// scripts/verify-duck-route-generator.ts — Verification of duck race route generator physics, monotone progress, open pond wander, lead changes, and weighted draws
import { generateDuckRaceRoutes } from "../lib/pick/duck-route-generator";
import { pickWeightedDuckItem } from "../modes/duck-race/duck-race.logic";
import type { PoolItem } from "../types";

console.log("=== STARTING DUCK RACE ROUTE GENERATOR VERIFICATION ===");

const TEST_SIZES = [2, 12, 30, 50, 60];

console.log("\n[1] Testing route physics across sizes N =", TEST_SIZES.join(", "));

for (const n of TEST_SIZES) {
  const items: PoolItem[] = Array.from({ length: n }, (_, i) => ({
    id: `duck-${i + 1}`,
    label: `Vịt Số ${i + 1}`,
    weight: 1,
  }));

  // Test across 5 distinct random winners for each size
  for (let run = 0; run < 5; run += 1) {
    const winnerIndex = (run * 7 + 3) % n;
    const winnerId = items[winnerIndex].id;
    const seed = 1000 + n * 10 + run;

    const sim = generateDuckRaceRoutes(items, winnerId, seed);

    if (sim.winnerId !== winnerId) {
      throw new Error(`Winner ID mismatch: expected ${winnerId}, got ${sim.winnerId}`);
    }
    if (sim.routes.length !== n) {
      throw new Error(`Route count mismatch: expected ${n}, got ${sim.routes.length}`);
    }

    // Verify lead changes (at least 4 for N >= 2)
    if (n >= 2 && sim.leadChangesCount < 4) {
      throw new Error(`Size N=${n} had only ${sim.leadChangesCount} lead changes (required >= 4)`);
    }

    const winnerRoute = sim.routes.find((r) => r.id === winnerId);
    if (!winnerRoute) {
      throw new Error(`Winner route not found for ${winnerId}`);
    }
    if (!winnerRoute.isWinner || winnerRoute.finishRank !== 1) {
      throw new Error(`Winner route did not achieve rank 1! rank = ${winnerRoute.finishRank}`);
    }

    // Verify every duck's waypoints
    for (const route of sim.routes) {
      const wp = route.waypoints;
      if (wp.length !== sim.sampleCount) {
        throw new Error(`Sample count mismatch: expected ${sim.sampleCount}, got ${wp.length}`);
      }

      for (let s = 1; s < wp.length; s += 1) {
        const curr = wp[s];
        const prev = wp[s - 1];

        // 1. Strictly monotone progress
        if (curr.progress < prev.progress) {
          throw new Error(
            `Monotonicity violation on duck ${route.id} at step ${s}: prev ${prev.progress} > curr ${curr.progress}`
          );
        }

        // 2. Vertical position in [0, 1]
        if (curr.yFrac < 0 || curr.yFrac > 1) {
          throw new Error(`Vertical boundary violation on duck ${route.id}: yFrac = ${curr.yFrac}`);
        }
      }

      // Final progress check
      const finalP = wp[wp.length - 1].progress;
      if (route.isWinner) {
        if (Math.abs(finalP - 1.0) > 0.0001) {
          throw new Error(`Winner final progress was ${finalP}, expected 1.000`);
        }
      } else {
        if (finalP >= 1.0) {
          throw new Error(`Non-winner ${route.id} finished at ${finalP} >= 1.0`);
        }
      }
    }
  }

  console.log(`✓ N = ${n.toString().padStart(2)}: 100% monotone progress, open pond [0, 1] yFrac, >= 4 lead changes, winner finished first.`);
}

console.log("\n[2] Testing 20,000 draws for weighted odds accuracy:");
const weightedDucks: PoolItem[] = [
  { id: "d-1", label: "Vịt Vàng", weight: 1 },  // 10%
  { id: "d-2", label: "Vịt Xanh", weight: 2 },  // 20%
  { id: "d-3", label: "Vịt Trắng", weight: 5 }, // 50%
  { id: "d-4", label: "Vịt Nâu", weight: 2 },   // 20%
];

const drawCounts: Record<string, number> = { "d-1": 0, "d-2": 0, "d-3": 0, "d-4": 0 };
const totalDraws = 20000;

for (let i = 0; i < totalDraws; i += 1) {
  const winner = pickWeightedDuckItem(weightedDucks);
  drawCounts[winner.id] = (drawCounts[winner.id] ?? 0) + 1;
}

const expectedFreqs: Record<string, number> = {
  "d-1": 0.10,
  "d-2": 0.20,
  "d-3": 0.50,
  "d-4": 0.20,
};

for (const [id, expectedPct] of Object.entries(expectedFreqs)) {
  const actualCount = drawCounts[id];
  const actualPct = actualCount / totalDraws;
  const diffPct = Math.abs(actualPct - expectedPct);
  console.log(
    `  Duck ${id}: expected ${(expectedPct * 100).toFixed(1)}%, actual ${(actualPct * 100).toFixed(2)}% (${actualCount}/${totalDraws}, diff: ${(diffPct * 100).toFixed(2)}%)`
  );
  if (diffPct > 0.015) {
    throw new Error(`Duck ${id} probability deviation too high: ${diffPct} > 0.015`);
  }
}
console.log("✓ 20,000 draws match weighted odds within statistical tolerance (diff < 1.5%).");

console.log("\n=== ALL DUCK RACE ROUTE GENERATOR VERIFICATIONS PASSED ===");
