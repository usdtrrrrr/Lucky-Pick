// modes/duck-race/duck-race-script.ts — Duck race simulation script integrating pure open-pond route generator with timeline interpolation
import { generateDuckRaceRoutes } from "@/lib/pick";
import type { Pool } from "@/types";
import {
  buildDuckRaceLanes,
  clampUnit,
  RACE_CHECKPOINTS,
  runDuckRace,
  secureRandomUnit,
  SLOW_MOTION_START_PROGRESS,
  type DuckLane,
  type DuckRacePlan,
  type RaceFrameSnapshot,
  type RaceKeyframe,
} from "./duck-race.logic";
import { buildCommentaryTimeline } from "./duck-race-commentary";

export const COUNTDOWN_STEP_MS = 620;
export const FAST_STAGE_MS = 3200;
export const SLOW_MO_STAGE_MS = 2200;
export const PHOTO_FINISH_MS = 1150;

export function mapElapsedToRaceProgress(elapsedMs: number): number {
  if (elapsedMs <= FAST_STAGE_MS) {
    return (Math.max(0, elapsedMs) / FAST_STAGE_MS) * SLOW_MOTION_START_PROGRESS;
  }
  const slowElapsed = Math.min(SLOW_MO_STAGE_MS, elapsedMs - FAST_STAGE_MS);
  const slowRatio = slowElapsed / SLOW_MO_STAGE_MS;
  return (
    SLOW_MOTION_START_PROGRESS + slowRatio * (1 - SLOW_MOTION_START_PROGRESS)
  );
}

export function createDuckRacePlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): DuckRacePlan {
  const result = runDuckRace(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const lanes = buildDuckRaceLanes(pool.items);
  const seed = Math.max(1, Math.floor(clampUnit(rng(), 0.0001, 0.9999) * 1000000));
  const simulation = generateDuckRaceRoutes(pool.items, winner.id, seed);

  const sortedRoutes = [...simulation.routes].sort(
    (a, b) => a.finishRank - b.finishRank
  );
  const runnerUpRoute = sortedRoutes[1] ?? sortedRoutes[0];
  const challengerRoute = sortedRoutes[2] ?? null;

  const laneById = new Map(lanes.map((lane) => [lane.item.id, lane]));
  const runnerUpItem = laneById.get(runnerUpRoute.id)?.item ?? lanes[0].item;
  const challengerItem = challengerRoute
    ? laneById.get(challengerRoute.id)?.item ?? null
    : null;

  const runnerUpFinal =
    runnerUpRoute.waypoints[runnerUpRoute.waypoints.length - 1]?.progress ?? 0.96;
  const gapSeconds = Math.round(((1 - runnerUpFinal) * 4.5 + 0.02) * 100) / 100;

  const keyframes: RaceKeyframe[] = RACE_CHECKPOINTS.map((t) => {
    const stepIdx = Math.min(
      simulation.sampleCount - 1,
      Math.round(t * (simulation.sampleCount - 1))
    );
    const progressByItemId: Record<string, number> = {};
    let leaderId = winner.id;
    let bestPos = -1;

    for (const route of simulation.routes) {
      const pos = route.waypoints[stepIdx]?.progress ?? 0;
      progressByItemId[route.id] = pos;
      if (pos > bestPos) {
        bestPos = pos;
        leaderId = route.id;
      }
    }

    return { t, progressByItemId, leaderId };
  });

  const commentaryEvents = buildCommentaryTimeline(
    winner,
    runnerUpItem,
    challengerItem,
    gapSeconds
  );

  return {
    result,
    lanes,
    keyframes,
    simulation,
    commentaryEvents,
    leadChangesCount: simulation.leadChangesCount,
    runnerUpItem,
    finishGapSeconds: gapSeconds,
  };
}

export function evaluateRaceFrame(
  plan: DuckRacePlan,
  normalizedProgress: number
): RaceFrameSnapshot {
  const clamped = clampUnit(normalizedProgress, 0, 1);
  const { lanes, commentaryEvents, simulation } = plan;

  const positionsByItemId: Record<string, number> = {};
  const yByItemId: Record<string, number> = {};
  const speedsByItemId: Record<string, number> = {};
  const bumpingByItemId: Record<string, boolean> = {};

  if (simulation && simulation.routes.length > 0) {
    const maxIdx = simulation.sampleCount - 1;
    const floatIdx = clamped * maxIdx;
    const lowIdx = Math.min(maxIdx, Math.floor(floatIdx));
    const highIdx = Math.min(maxIdx, lowIdx + 1);
    const localT = floatIdx - lowIdx;

    for (const route of simulation.routes) {
      const wpLow = route.waypoints[lowIdx];
      const wpHigh = route.waypoints[highIdx] ?? wpLow;
      positionsByItemId[route.id] =
        wpLow.progress + (wpHigh.progress - wpLow.progress) * localT;
      yByItemId[route.id] =
        wpLow.yFrac + (wpHigh.yFrac - wpLow.yFrac) * localT;
      speedsByItemId[route.id] =
        wpLow.speed + (wpHigh.speed - wpLow.speed) * localT;
      bumpingByItemId[route.id] = false;
    }

    // Detect close duck-to-duck passes for playful bump wiggle
    if (clamped > 0.02 && clamped < 0.995) {
      const routes = simulation.routes;
      for (let i = 0; i < routes.length; i += 1) {
        const idA = routes[i].id;
        for (let j = i + 1; j < routes.length; j += 1) {
          const idB = routes[j].id;
          const dx = Math.abs(positionsByItemId[idA] - positionsByItemId[idB]);
          const dy = Math.abs(yByItemId[idA] - yByItemId[idB]);
          if (dx < 0.022 && dy < 0.055) {
            bumpingByItemId[idA] = true;
            bumpingByItemId[idB] = true;
          }
        }
      }
    }
  } else {
    lanes.forEach((lane, idx) => {
      positionsByItemId[lane.item.id] = clamped;
      yByItemId[lane.item.id] = 0.08 + (0.84 * (idx + 0.5)) / lanes.length;
      speedsByItemId[lane.item.id] = 1;
      bumpingByItemId[lane.item.id] = false;
    });
  }

  const rankings: DuckLane[] = [...lanes].sort(
    (a, b) =>
      (positionsByItemId[b.item.id] ?? 0) - (positionsByItemId[a.item.id] ?? 0)
  );
  const leaderId = rankings[0]?.item.id ?? lanes[0].item.id;

  let activeCommentary = commentaryEvents[0];
  for (const event of commentaryEvents) {
    if (clamped >= event.atProgress) {
      activeCommentary = event;
    }
  }

  return {
    positionsByItemId,
    yByItemId,
    speedsByItemId,
    bumpingByItemId,
    rankings,
    leaderId,
    activeCommentary,
    isSlowMotion: clamped >= SLOW_MOTION_START_PROGRESS && clamped < 1,
  };
}
