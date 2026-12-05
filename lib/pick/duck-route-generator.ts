// lib/pick/duck-route-generator.ts — Pure physics route generator for open pond duck races with personalities, wander, and lead changes
import type { PoolItem } from "@/types";

export type DuckPersonality = "sprinter" | "steady" | "finisher";

export interface DuckWaypoint {
  timeFrac: number;
  progress: number;
  yFrac: number;
  speed: number;
}

export interface DuckRoute {
  id: string;
  label: string;
  personality: DuckPersonality;
  waypoints: DuckWaypoint[];
  initialY: number;
  finishRank: number;
  isWinner: boolean;
}

export interface DuckRaceSimulation {
  winnerId: string;
  routes: DuckRoute[];
  sampleCount: number;
  leadChangesCount: number;
}

function mulberry32(a: number): () => number {
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDuckRaceRoutes(
  items: PoolItem[],
  winnerId: string,
  seed = 42
): DuckRaceSimulation {
  if (items.length < 2) {
    throw new Error("Duck race requires at least 2 items");
  }

  const rng = mulberry32(seed);
  const N = items.length;
  const winnerIndex = items.findIndex((item) => item.id === winnerId);
  if (winnerIndex === -1) {
    throw new Error(`Winner ID "${winnerId}" not found in items list.`);
  }

  const sampleCount = 101;
  const personalities: DuckPersonality[] = items.map((_, i) => {
    if (i === winnerIndex) {
      return (["finisher", "sprinter", "steady"] as const)[Math.floor(rng() * 3)];
    }
    const r = rng();
    return r < 0.38 ? "sprinter" : r < 0.72 ? "steady" : "finisher";
  });

  const pickDifferent = (exclude: number): number => {
    const avail = Array.from({ length: N }, (_, i) => i).filter((i) => i !== exclude);
    return avail[Math.floor(rng() * avail.length)];
  };
  const l0 = pickDifferent(winnerIndex);
  const l1 = pickDifferent(l0);
  const l2 = pickDifferent(l1);
  const l3 = pickDifferent(l2);
  const l4 = l3 === winnerIndex ? pickDifferent(winnerIndex) : l3;
  const leadersSequence = [l0, l1, l2, l3, l4];

  const initialYs = items.map((_, i) => 0.08 + (0.84 * (i + 0.5)) / N);
  const wanderPhases = items.map(() => rng() * Math.PI * 2);
  const wanderFreqs = items.map(() => 1.8 + rng() * 2.2);

  const rawProgress: number[][] = Array.from({ length: N }, () => [0]);
  const rawYs: number[][] = Array.from({ length: N }, (_, i) => [initialYs[i]]);

  let currentLeader = -1;
  let leadChanges = 0;

  for (let s = 1; s < sampleCount; s += 1) {
    const t = s / (sampleCount - 1);
    let maxPrevP = 0;
    for (let i = 0; i < N; i += 1) {
      if (rawProgress[i][s - 1] > maxPrevP) maxPrevP = rawProgress[i][s - 1];
    }

    let intendedLeader = -1;
    if (t >= 0.10 && t < 0.22) intendedLeader = leadersSequence[0];
    else if (t >= 0.26 && t < 0.38) intendedLeader = leadersSequence[1];
    else if (t >= 0.42 && t < 0.54) intendedLeader = leadersSequence[2];
    else if (t >= 0.58 && t < 0.70) intendedLeader = leadersSequence[3];
    else if (t >= 0.74 && t < 0.84) intendedLeader = leadersSequence[4];
    else if (t >= 0.88) intendedLeader = winnerIndex;

    for (let i = 0; i < N; i += 1) {
      const pers = personalities[i];
      let speedFactor = 1.0;

      if (pers === "sprinter") speedFactor = t < 0.45 ? 1.35 : t < 0.75 ? 0.92 : 0.75;
      else if (pers === "finisher") speedFactor = t < 0.5 ? 0.82 : t < 0.8 ? 1.05 : 1.45;
      else speedFactor = 1.0 + Math.sin(t * 8 + i) * 0.12;

      const prevP = rawProgress[i][s - 1];
      if (i === intendedLeader) {
        speedFactor += 1.6;
        const deficit = maxPrevP - prevP;
        if (deficit > 0) speedFactor += Math.min(4.5, deficit * 70);
      }
      if (i === winnerIndex && t >= 0.88) {
        speedFactor += 2.2;
        const deficit = maxPrevP - prevP;
        if (deficit > 0) speedFactor += Math.min(5.0, deficit * 80);
      }

      const delta = 0.01 * speedFactor + rng() * 0.002;
      rawProgress[i].push(prevP + Math.max(0.001, delta));

      const baseWander = Math.sin(t * Math.PI * 2 * wanderFreqs[i] + wanderPhases[i]) * 0.038;
      const noise = (rng() - 0.5) * 0.012;
      rawYs[i].push(Math.min(0.92, Math.max(0.08, initialYs[i] + baseWander + noise)));
    }

    for (let i = 0; i < N; i += 1) {
      for (let j = i + 1; j < N; j += 1) {
        const dy = rawYs[i][s] - rawYs[j][s];
        const dist = Math.abs(dy);
        const minDist = 0.045;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.35;
          const sign = dy >= 0 ? 1 : -1;
          rawYs[i][s] = Math.min(0.92, Math.max(0.08, rawYs[i][s] + push * sign));
          rawYs[j][s] = Math.min(0.92, Math.max(0.08, rawYs[j][s] - push * sign));
        }
      }
    }

    let stepLeader = 0;
    let maxP = rawProgress[0][s];
    for (let i = 1; i < N; i += 1) {
      if (rawProgress[i][s] > maxP) {
        maxP = rawProgress[i][s];
        stepLeader = i;
      }
    }
    if (currentLeader === -1) {
      currentLeader = stepLeader;
    } else if (stepLeader !== currentLeader) {
      currentLeader = stepLeader;
      leadChanges += 1;
    }
  }

  const winnerFinalRaw = rawProgress[winnerIndex][sampleCount - 1];
  const normalizedProgress: number[][] = Array.from({ length: N }, () => []);

  for (let i = 0; i < N; i += 1) {
    const isWin = i === winnerIndex;
    const finalRaw = rawProgress[i][sampleCount - 1];
    const targetFinal = isWin ? 1.0 : Math.min(0.985, 0.94 + (rng() * 0.04));

    for (let s = 0; s < sampleCount; s += 1) {
      if (s === 0) {
        normalizedProgress[i].push(0);
      } else if (s === sampleCount - 1) {
        normalizedProgress[i].push(targetFinal);
      } else {
        const rawFrac = rawProgress[i][s] / (isWin ? winnerFinalRaw : Math.max(finalRaw, winnerFinalRaw));
        const val = rawFrac * (isWin ? 1.0 : targetFinal);
        const prev = normalizedProgress[i][s - 1];
        normalizedProgress[i].push(Math.max(prev + 0.0006, Math.min(0.995, val)));
      }
    }
  }

  const finalEntries = items.map((_, i) => ({
    index: i,
    finalP: normalizedProgress[i][sampleCount - 1],
  }));
  finalEntries.sort((a, b) => b.finalP - a.finalP);

  const finishRanks: number[] = new Array(N);
  finalEntries.forEach((entry, rankIdx) => {
    finishRanks[entry.index] = rankIdx + 1;
  });

  const routes: DuckRoute[] = items.map((item, i) => {
    const waypoints: DuckWaypoint[] = [];
    for (let s = 0; s < sampleCount; s += 1) {
      const timeFrac = s / (sampleCount - 1);
      const progress = normalizedProgress[i][s];
      const prevP = s > 0 ? normalizedProgress[i][s - 1] : 0;
      const speed = Math.max(0.4, (progress - prevP) * 100);

      waypoints.push({ timeFrac, progress, yFrac: rawYs[i][s], speed });
    }

    return {
      id: item.id,
      label: item.label,
      personality: personalities[i],
      waypoints,
      initialY: initialYs[i],
      finishRank: finishRanks[i],
      isWinner: i === winnerIndex,
    };
  });

  return { winnerId, routes, sampleCount, leadChangesCount: leadChanges };
}
