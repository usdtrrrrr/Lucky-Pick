// scripts/verify-plinko-physics.ts — 1000-drop Plinko geometry, trajectory, accuracy, and weighted-odds check
import assert from "node:assert/strict";
import {
  measurePlinkoTrajectory,
  createPlinkoDropPlan,
  resolvePlinkoSlotAtX,
} from "../modes/plinko/plinko-path";
import type { Pool } from "../types";

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeWeightedPool(count: number): Pool {
  return {
    id: `plinko-verify-${count}`,
    ownerId: "verify",
    name: `Plinko Verify N=${count}`,
    kind: "list",
    items: Array.from({ length: count }, (_, i) => ({
      id: `item-${i + 1}`,
      label: `Item ${i + 1}`,
      weight: (i % 3) + 1,
    })),
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

const COUNTS = [3, 12, 30, 50, 60] as const;
const DROPS_PER_N = 1000;
const rng = createSeededRng(20261205);

console.log("=== Plinko Physics & Trajectory Verification (1000 drops each) ===");

for (const count of COUNTS) {
  const pool = makeWeightedPool(count);
  const wins = new Array<number>(count).fill(0);
  const idToIndex = new Map(pool.items.map((item, idx) => [item.id, idx]));

  let minPegHits = Infinity;
  let minDirChanges = Infinity;
  let minLateralSpan = Infinity;
  let minStartOffset = Infinity;
  let sumCandidates = 0;
  let fallbackCount = 0;

  let checkedGeometry = false;
  let expectedWeights: number[] = [];
  let totalWeight = 0;

  for (let d = 0; d < DROPS_PER_N; d += 1) {
    const plan = createPlinkoDropPlan(pool, rng);
    const { geometry, frames, slots, winningSlotIndex } = plan;

    if (!checkedGeometry) {
      checkedGeometry = true;
      const sumR = geometry.ballRadius + geometry.pegRadius;
      const quarterSpacing = geometry.pegSpacingX / 4;
      assert(
        sumR > quarterSpacing,
        `[N=${count}] Corridor invariant violated: sumR=${sumR.toFixed(3)} <= spacingX/4=${quarterSpacing.toFixed(3)}`
      );
      assert(
        sumR * 2 < geometry.pegSpacingX,
        `[N=${count}] Jamming invariant violated: 2*sumR=${(sumR * 2).toFixed(3)} >= spacingX=${geometry.pegSpacingX.toFixed(3)}`
      );
      assert(geometry.pegRows >= 14, `[N=${count}] Expected >= 14 rows, got ${geometry.pegRows}`);
      expectedWeights = slots.map((s) => s.weight);
      totalWeight = expectedWeights.reduce((acc, w) => acc + w, 0);
    }

    const last = frames[frames.length - 1];
    assert(last, `[N=${count}] Empty physics frames`);
    const landed = resolvePlinkoSlotAtX(slots, last.x);
    assert.equal(
      landed?.slotIndex,
      winningSlotIndex,
      `[N=${count}] Drop #${d} landed in ${landed?.slotIndex}, expected ${winningSlotIndex}`
    );

    const startOffset = Math.abs(frames[0].x - slots[winningSlotIndex].centerX);
    const metrics = measurePlinkoTrajectory(frames);
    if (metrics.pegCollisions < minPegHits) minPegHits = metrics.pegCollisions;
    if (metrics.directionChanges < minDirChanges) minDirChanges = metrics.directionChanges;
    if (metrics.lateralSpanNorm < minLateralSpan) minLateralSpan = metrics.lateralSpanNorm;
    if (startOffset < minStartOffset) minStartOffset = startOffset;

    assert(
      metrics.pegCollisions >= 8,
      `[N=${count}] Drop #${d} had only ${metrics.pegCollisions} peg collisions (< 8)`
    );
    assert(
      metrics.directionChanges >= 3,
      `[N=${count}] Drop #${d} had only ${metrics.directionChanges} direction changes (< 3)`
    );
    assert(
      metrics.lateralSpanNorm >= 0.15,
      `[N=${count}] Drop #${d} lateral travel=${(metrics.lateralSpanNorm * 100).toFixed(2)}% (< 15%)`
    );

    const winnerIdx = idToIndex.get(plan.result.selectedItems[0].id);
    assert(winnerIdx !== undefined);
    wins[winnerIdx] += 1;
    sumCandidates += plan.candidatesTried;
    if (plan.usedSteeringFallback) fallbackCount += 1;
  }

  let maxAbsDiff = 0;
  let maxZ = 0;
  for (let i = 0; i < count; i += 1) {
    const expectedP = expectedWeights[i] / totalWeight;
    const observedP = wins[i] / DROPS_PER_N;
    const absDiff = Math.abs(observedP - expectedP);
    const stdErr = Math.sqrt((expectedP * (1 - expectedP)) / DROPS_PER_N);
    const z = stdErr > 0 ? absDiff / stdErr : 0;
    if (absDiff > maxAbsDiff) maxAbsDiff = absDiff;
    if (z > maxZ) maxZ = z;
  }
  assert(
    maxZ <= 4.2,
    `[N=${count}] Weighted odds z-score ${maxZ.toFixed(2)} exceeded 4.2`
  );

  const sampleGeo = createPlinkoDropPlan(pool, rng).geometry;
  console.log(
    `[N=${String(count).padStart(2)}] rows=${sampleGeo.pegRows} cols=${sampleGeo.pegColsBase} ballR=${sampleGeo.ballRadius.toFixed(2)} pegR=${sampleGeo.pegRadius.toFixed(2)} sumR=${(sampleGeo.ballRadius + sampleGeo.pegRadius).toFixed(2)} > sp/4=${(sampleGeo.pegSpacingX / 4).toFixed(2)} | minHits=${minPegHits} minTurns=${minDirChanges} minLat=${(minLateralSpan * 100).toFixed(1)}% startOff>=${(minStartOffset * 100).toFixed(1)}% | landed=100% steerFB=${fallbackCount}/${DROPS_PER_N} avgCand=${(sumCandidates / DROPS_PER_N).toFixed(1)} maxProbDiff=${(maxAbsDiff * 100).toFixed(2)}% zMax=${maxZ.toFixed(2)} PASS`
  );
}

console.log("ALL PLINKO PHYSICS & TRAJECTORY ASSERTIONS PASSED");
