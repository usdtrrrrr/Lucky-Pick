// scripts/verify-pacing-task2.ts — Verification script for Spin Wheel, Slot Machine, and Digit Roller pacing adoption
import assert from "node:assert/strict";
import {
  DRAMA_LEVELS,
  resolveModePacingTimeline,
  type DramaLevel,
} from "../lib/pacing";
import { sampleWheelRotationAtElapsed } from "../modes/spin-wheel/spin-wheel-pacing";
import { createSpinPlan } from "../modes/spin-wheel/spin-wheel.logic";
import {
  computeSlotPacingSchedule,
  ensureNearMissBeforeWinner,
} from "../modes/slot-machine/slot-machine-pacing";
import { createSlotSpinPlan } from "../modes/slot-machine/slot-machine.logic";
import {
  computeDigitLockSchedule,
  computeSlotFlapStepTimesMs,
} from "../modes/digit-roller/digit-roller-pacing";
import { createDigitRollPlan } from "../modes/digit-roller/digit-roller.logic";
import type { Pool } from "../types";

const samplePool: Pool = {
  id: "test-pool",
  ownerId: "local-user",
  name: "Test Pool",
  kind: "list",
  items: [
    { id: "a", label: "Alpha", weight: 2 },
    { id: "b", label: "Beta", weight: 1 },
    { id: "c", label: "Gamma", weight: 3 },
    { id: "d", label: "Delta", weight: 1 },
    { id: "e", label: "Epsilon", weight: 2 },
    { id: "f", label: "Zeta", weight: 1 },
  ],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function makeRangePool(digits: number): Pool {
  const max = Math.pow(10, digits) - 1;
  const min = digits === 1 ? 0 : Math.pow(10, digits - 1);
  const items = Array.from({ length: 12 }, (_, idx) => {
    const num = Math.min(max, min + idx);
    return {
      id: `n-${num}`,
      label: String(num),
      weight: 1,
    };
  });
  return {
    id: `range-${digits}`,
    ownerId: "local-user",
    name: `${digits}-digit Range`,
    kind: "range",
    range: { min, max, step: 1 },
    items,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

console.log("=== Task 2 Verification: Spin Wheel ===");
for (const level of DRAMA_LEVELS) {
  const timeline = resolveModePacingTimeline("spin-wheel", level, false);
  const startRot = 120;
  const plan = createSpinPlan(samplePool, startRot, 7, () => 0.42);
  const totalDelta = plan.targetRotation - startRot;

  const windSample = sampleWheelRotationAtElapsed(
    startRot,
    plan.targetRotation,
    plan.winningSlice.sweepAngle,
    timeline,
    timeline.phases[0].durationMs * 0.5
  );
  assert(
    windSample.rotation < startRot,
    `[${level}] expected negative pullback during wind-up`
  );

  const at60Ms = timeline.totalMs * 0.6;
  const sampleAt60 = sampleWheelRotationAtElapsed(
    startRot,
    plan.targetRotation,
    plan.winningSlice.sweepAngle,
    timeline,
    at60Ms
  );
  const coveredFrac60 = (sampleAt60.rotation - startRot) / totalDelta;
  const tail40Pct = (1 - coveredFrac60) * 100;

  const endSample = sampleWheelRotationAtElapsed(
    startRot,
    plan.targetRotation,
    plan.winningSlice.sweepAngle,
    timeline,
    timeline.totalMs
  );
  assert.equal(endSample.rotation, plan.targetRotation);
  assert.equal(endSample.isComplete, true);
  assert(
    tail40Pct <= 15,
    `[${level}] expected tail 40% angle <= 15%, got ${tail40Pct.toFixed(2)}%`
  );

  console.log(
    `[spin-wheel][${level}] total=${timeline.totalMs}ms | covered@60%=${(coveredFrac60 * 100).toFixed(2)}% | tail40%=${tail40Pct.toFixed(2)}% <= 15% PASS`
  );
}

console.log("\n=== Task 2 Verification: Slot Machine ===");
for (const level of DRAMA_LEVELS) {
  const timeline = resolveModePacingTimeline("slot-machine", level, false);
  const schedule = computeSlotPacingSchedule(level, false);
  const plan = createSlotSpinPlan(samplePool, [], false, level, false, () => 0.35);

  assert.equal(schedule.revealAtMs, timeline.totalMs);
  assert(schedule.reelStopAtMs[0] < schedule.reelStopAtMs[1]);
  assert(schedule.reelStopAtMs[1] < schedule.reelStopAtMs[2]);
  assert(schedule.reelStopAtMs[2] < schedule.revealAtMs);

  const reel3 = plan.reels[2];
  const itemBeforeWinner = reel3.strip[reel3.targetIndex - 1];
  const checked = ensureNearMissBeforeWinner(
    [plan.result.selectedItems[0]],
    samplePool.items,
    plan.result.selectedItems[0]
  );
  assert.notEqual(checked[0].id, plan.result.selectedItems[0].id);
  assert.notEqual(itemBeforeWinner?.id, plan.result.selectedItems[0].id);

  console.log(
    `[slot-machine][${level}] total=${schedule.revealAtMs}ms | stops=[${schedule.reelStopAtMs.join(", ")}] | nearMiss=${itemBeforeWinner?.label} -> winner=${plan.result.selectedItems[0].label} PASS`
  );
}

console.log("\n=== Task 2 Verification: Digit Roller (1–4 digits) ===");
for (const digits of [1, 2, 3, 4]) {
  const pool = makeRangePool(digits);
  for (const level of DRAMA_LEVELS as readonly DramaLevel[]) {
    const timeline = resolveModePacingTimeline("digit-roller", level, false);
    const schedule = computeDigitLockSchedule(digits, level, false);
    const plan = createDigitRollPlan(pool, pool.items, () => 0.5, level, false);

    assert.equal(plan.slots.length, digits);
    assert.equal(schedule.revealAtMs, timeline.totalMs);
    assert.equal(plan.totalDurationMs, timeline.totalMs);

    for (let i = 1; i < schedule.lockDelaysMs.length; i += 1) {
      assert(
        schedule.lockDelaysMs[i] > schedule.lockDelaysMs[i - 1],
        `[${digits}d][${level}] lock delays must increase strictly left to right`
      );
    }

    const lastSlot = plan.slots[digits - 1];
    const lastFlaps = computeSlotFlapStepTimesMs(
      lastSlot.targetStripIndex,
      lastSlot.lockDelayMs,
      lastSlot.crawlStartMs,
      true
    );
    assert(lastFlaps.length === lastSlot.targetStripIndex);
    const tailGap = lastFlaps[lastFlaps.length - 1] - lastFlaps[lastFlaps.length - 2];
    const midGap =
      lastFlaps[Math.floor(lastFlaps.length * 0.5)] -
      lastFlaps[Math.floor(lastFlaps.length * 0.5) - 1];
    assert(
      tailGap > midGap,
      `[${digits}d][${level}] final digit tail flap gap (${tailGap}ms) must exceed mid gap (${midGap}ms)`
    );

    if (digits === 4 || level === "dramatic") {
      console.log(
        `[digit-roller][${digits}d][${level}] total=${plan.totalDurationMs}ms | locks=[${schedule.lockDelaysMs.join(", ")}] | lastFlapGaps: mid=${midGap}ms -> tail=${tailGap}ms PASS`
      );
    }
  }
}

const reducedWheel = resolveModePacingTimeline("spin-wheel", "dramatic", true);
const reducedSlot = computeSlotPacingSchedule("dramatic", true);
const reducedDigit = computeDigitLockSchedule(4, "dramatic", true);
assert.equal(reducedWheel.totalMs, 0);
assert.equal(reducedSlot.revealAtMs, 0);
assert.equal(reducedDigit.revealAtMs, 0);
console.log("\n[reduced-motion] wheel=0ms | slot=0ms | digit=0ms PASS");
