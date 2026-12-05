// scripts/verify-pacing-task3.ts — Verification script for Plinko and Duck Race pacing adoption
import assert from "node:assert/strict";
import { DRAMA_LEVELS, resolveModePacingTimeline } from "../lib/pacing";
import {
  computePlinkoPlaybackSchedule,
  getLastTwoPegRowsYNorm,
  PLINKO_SLOWMO_RELATIVE_SCALE,
  samplePlinkoPlaybackAtElapsed,
} from "../modes/plinko/plinko-pacing";
import { createPlinkoDropPlan, resolvePlinkoSlotAtX } from "../modes/plinko/plinko-path";
import {
  computeDuckRacePacingSchedule,
  DUCK_SLOW_MO_PROGRESS,
  sampleDuckRaceProgressAtElapsed,
} from "../modes/duck-race/duck-race-pacing";
import { createDuckRacePlan, evaluateRaceFrame } from "../modes/duck-race/duck-race-script";
import type { Pool } from "../types";

const testPool: Pool = {
  id: "task3-pool",
  ownerId: "local-user",
  name: "Task 3 Test Pool",
  kind: "list",
  items: Array.from({ length: 10 }, (_, idx) => ({
    id: `item-${idx + 1}`,
    label: `Contender ${idx + 1}`,
    weight: (idx % 3) + 1,
  })),
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

console.log("=== Task 3 Verification: Plinko ===");
const plinkoPlan = createPlinkoDropPlan(testPool, () => 0.48);
const lastRecordedFrame = plinkoPlan.frames[plinkoPlan.frames.length - 1];
assert(lastRecordedFrame, "Plinko plan must contain recorded physics frames");
const landedSlot = resolvePlinkoSlotAtX(plinkoPlan.slots, lastRecordedFrame.x);
assert.equal(
  landedSlot?.slotIndex,
  plinkoPlan.winningSlotIndex,
  "Recorded physics trajectory must stay unchanged and settle in winning slot"
);

const slowZoneY = getLastTwoPegRowsYNorm(plinkoPlan.geometry.pegRows);
for (const level of DRAMA_LEVELS) {
  const timeline = resolveModePacingTimeline("plinko", level, false);
  const schedule = computePlinkoPlaybackSchedule(plinkoPlan, level, false);
  assert.equal(schedule.totalPlaybackMs, timeline.totalMs);

  const relativeScale = schedule.slowmoTimeScale / schedule.normalTimeScale;
  assert(
    Math.abs(relativeScale - PLINKO_SLOWMO_RELATIVE_SCALE) < 0.01,
    `[${level}] expected relative slow-mo time scale ~0.35, got ${relativeScale.toFixed(4)}`
  );

  const beforeSplit = samplePlinkoPlaybackAtElapsed(
    schedule,
    schedule.normalRealDurationMs * 0.5
  );
  const inSlowMo = samplePlinkoPlaybackAtElapsed(
    schedule,
    schedule.normalRealDurationMs + schedule.slowmoRealDurationMs * 0.4
  );
  const inHold = samplePlinkoPlaybackAtElapsed(
    schedule,
    schedule.totalPlaybackMs - schedule.settleHoldMs * 0.5
  );
  const atEnd = samplePlinkoPlaybackAtElapsed(schedule, schedule.totalPlaybackMs);

  assert.equal(beforeSplit.isSlowMotion, false);
  assert.equal(inSlowMo.isSlowMotion, true);
  assert.equal(inHold.phaseName, "settle-hold");
  assert.equal(inHold.simTimeMs, schedule.recordedDurationMs);
  assert.equal(atEnd.isComplete, true);

  console.log(
    `[plinko][${level}] total=${schedule.totalPlaybackMs}ms | slowZoneY=${slowZoneY.toFixed(3)} | relScale=${relativeScale.toFixed(3)} | hold=${schedule.settleHoldMs}ms PASS`
  );
}

console.log("\n=== Task 3 Verification: Duck Race ===");
const duckPlan = createDuckRacePlan(testPool, () => 0.37);
const winnerId = duckPlan.result.selectedItems[0].id;
assert(
  duckPlan.leadChangesCount >= 3,
  `Expected >= 3 lead changes, got ${duckPlan.leadChangesCount}`
);

const finalFrame = evaluateRaceFrame(duckPlan, 1);
assert.equal(
  finalFrame.leaderId,
  winnerId,
  "Pre-selected winner must strictly finish first at progress = 1"
);
assert.equal(finalFrame.positionsByItemId[winnerId], 1);
for (const lane of duckPlan.lanes) {
  if (lane.item.id !== winnerId) {
    assert(
      finalFrame.positionsByItemId[lane.item.id] < 1,
      `Opponent ${lane.item.label} finished >= 1`
    );
  }
}

for (const level of DRAMA_LEVELS) {
  const timeline = resolveModePacingTimeline("duck-race", level, false);
  const schedule = computeDuckRacePacingSchedule(level, false);
  assert.equal(schedule.totalMs, timeline.totalMs);
  assert.deepEqual(
    schedule.countdownStepOffsetsMs.map((s) => s.value),
    [3, 2, 1, "GO"]
  );

  const mainSample = sampleDuckRaceProgressAtElapsed(
    schedule,
    schedule.mainRaceMs * 0.99
  );
  const slowSample = sampleDuckRaceProgressAtElapsed(
    schedule,
    schedule.mainRaceMs + schedule.slowMoMs * 0.5
  );
  const endSample = sampleDuckRaceProgressAtElapsed(
    schedule,
    schedule.raceDurationMs
  );

  assert.equal(mainSample.isSlowMotion, false);
  assert(mainSample.progress <= DUCK_SLOW_MO_PROGRESS + 0.001);
  assert.equal(slowSample.isSlowMotion, true);
  assert(slowSample.progress >= DUCK_SLOW_MO_PROGRESS);
  assert.equal(endSample.progress, 1);
  assert.equal(endSample.isComplete, true);

  console.log(
    `[duck-race][${level}] total=${schedule.totalMs}ms | countdown=${schedule.countdownMs}ms(3-2-1-GO) | slowMoFinal10%=${schedule.slowMoMs}ms | photoFreeze=${schedule.photoFinishMs}ms | leadChanges=${duckPlan.leadChangesCount} PASS`
  );
}

const reducedPlinko = computePlinkoPlaybackSchedule(plinkoPlan, "dramatic", true);
const reducedDuck = computeDuckRacePacingSchedule("dramatic", true);
assert.equal(reducedPlinko.totalPlaybackMs, 0);
assert.equal(reducedDuck.totalMs, 0);
console.log("\n[reduced-motion] plinko=0ms | duck-race=0ms PASS");
