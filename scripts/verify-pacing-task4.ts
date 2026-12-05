// scripts/verify-pacing-task4.ts — Verification script for Hot Potato and Claw Machine pacing adoption
import assert from "node:assert/strict";
import {
  DRAMA_LEVELS,
  getDramaMultiplier,
  resolveModePacingTimeline,
} from "../lib/pacing";
import { computeHotPotatoPacingSchedule } from "../modes/hot-potato/hot-potato-pacing";
import { createHotPotatoPlan } from "../modes/hot-potato/hot-potato.logic";
import { computeClawPacingSchedule } from "../modes/claw-machine/claw-pacing";
import { createClawPlan } from "../modes/claw-machine/claw-machine.logic";
import type { Pool } from "../types";

const testPool: Pool = {
  id: "task4-pool",
  ownerId: "local-user",
  name: "Task 4 Test Pool",
  kind: "list",
  items: Array.from({ length: 8 }, (_, idx) => ({
    id: `item-${idx + 1}`,
    label: `Contestant ${idx + 1}`,
    weight: (idx % 3) + 1,
  })),
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

console.log("=== Task 4 Verification: Hot Potato ===");
for (const level of DRAMA_LEVELS) {
  const mult = getDramaMultiplier(level);
  const timeline = resolveModePacingTimeline("hot-potato", level, false);
  const schedule = computeHotPotatoPacingSchedule(level, false, () => 0.41);
  const plan = createHotPotatoPlan(testPool, () => 0.41, level, false);

  assert.equal(schedule.totalMs, timeline.totalMs);
  assert.equal(plan.totalDurationMs, timeline.totalMs);

  const firstPassMs = schedule.openingIntervalsMs[0];
  const minFrenzyMs = Math.min(...schedule.frenzyIntervalsMs);
  const lastThree = schedule.finalThreeIntervalsMs;

  assert(
    Math.abs(firstPassMs - 700 * mult) < 40 * mult,
    `[${level}] first pass expected ~${Math.round(700 * mult)}ms, got ${firstPassMs}ms`
  );
  assert(
    minFrenzyMs <= 185 * mult,
    `[${level}] frenzy peak speed expected <= ${Math.round(185 * mult)}ms, got ${minFrenzyMs}ms`
  );
  for (const ms of lastThree) {
    assert(
      ms >= 600 * mult * 0.9 && ms <= 1200 * mult * 1.05,
      `[${level}] final 3 pass interval expected in [${600 * mult}, ${1200 * mult}], got ${ms}ms`
    );
  }

  const lastPass = plan.passes[plan.passes.length - 1];
  assert.equal(lastPass.itemId, plan.result.selectedItems[0].id);

  console.log(
    `[hot-potato][${level}] total=${plan.totalDurationMs}ms | open=${firstPassMs}ms -> minFrenzy=${minFrenzyMs}ms -> final3=[${lastThree.join(", ")}]ms + hold=${plan.preExplosionHoldMs}ms PASS`
  );
}

console.log("\n=== Task 4 Verification: Claw Machine ===");
for (const level of DRAMA_LEVELS) {
  const mult = getDramaMultiplier(level);
  const timeline = resolveModePacingTimeline("claw-machine", level, false);

  for (const didSlip of [false, true]) {
    const pacing = computeClawPacingSchedule(didSlip, level, false);
    assert.equal(pacing.revealAtMs, timeline.totalMs);

    const hoverStep = pacing.steps.find((s) => s.phase === "hovering");
    const gripStep = pacing.steps.find((s) => s.phase === "gripping");
    const slipStep = pacing.steps.find((s) => s.phase === "slipped");
    assert(hoverStep && Math.abs(hoverStep.durationMs - 1000 * mult) <= 5);
    assert(gripStep && Math.abs(gripStep.durationMs - 1000 * mult) <= 5);
    assert.equal(Boolean(slipStep), didSlip);

    console.log(
      `[claw-machine][${level}][slip=${didSlip}] total=${pacing.revealAtMs}ms | hover=${hoverStep.durationMs}ms | grip=${gripStep.durationMs}ms | phases=${pacing.steps.length} PASS`
    );
  }
}

const clawPlan = createClawPlan(testPool, 640, 320, () => 0.2);
assert.equal(clawPlan.targetCapsule.item.id, clawPlan.result.selectedItems[0].id);

const reducedPotato = createHotPotatoPlan(testPool, () => 0.5, "dramatic", true);
const reducedClaw = computeClawPacingSchedule(true, "dramatic", true);
assert.equal(reducedPotato.totalDurationMs, 0);
assert.equal(reducedClaw.revealAtMs, 0);
console.log("\n[reduced-motion] hot-potato=0ms | claw-machine=0ms PASS");
