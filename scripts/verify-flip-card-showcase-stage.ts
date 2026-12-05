// scripts/verify-flip-card-showcase-stage.ts — Offline verification for Flip Card showcase state, stage machine transitions, resets, Skip, and tap gating
import assert from "node:assert/strict";
import {
  computeFlipDownWaveSchedule,
  getPickStageButtonLabel,
  isTapAcceptedInStage,
  transitionPickStage,
  type PickFlowStage,
} from "../lib/pick/pick-stage-machine";
import { buildShufflePlan } from "../lib/pick/shuffle-plan";
import {
  createShowcaseCardDeck,
  createShuffledCardDeck,
} from "../modes/flip-card/flip-card.logic";
import type { PoolItem } from "../types";

console.log("=== FLIP CARD SHOWCASE & STAGE MACHINE VERIFICATION ===");

// 1. Verify valid transition flow: showcase -> flipDown -> shuffle -> ready -> revealed -> showcase
{
  console.log("\n1. Testing standard happy-path lifecycle...");
  let stage: PickFlowStage = "showcase";

  // showcase -> START -> flipDown
  let res = transitionPickStage(stage, { type: "START" });
  assert.equal(res.accepted, true);
  assert.equal(res.nextStage, "flipDown");
  stage = res.nextStage;

  // flipDown -> FINISH_FLIP_DOWN -> shuffle
  res = transitionPickStage(stage, { type: "FINISH_FLIP_DOWN" });
  assert.equal(res.accepted, true);
  assert.equal(res.nextStage, "shuffle");
  stage = res.nextStage;

  // shuffle -> FINISH_SHUFFLE -> ready
  res = transitionPickStage(stage, { type: "FINISH_SHUFFLE" });
  assert.equal(res.accepted, true);
  assert.equal(res.nextStage, "ready");
  stage = res.nextStage;

  // ready -> TAP_SLOT -> revealed
  res = transitionPickStage(stage, { type: "TAP_SLOT", slotId: "card-1" });
  assert.equal(res.accepted, true);
  assert.equal(res.nextStage, "revealed");
  stage = res.nextStage;

  // revealed -> FINISH_REVEAL -> showcase
  res = transitionPickStage(stage, { type: "FINISH_REVEAL" });
  assert.equal(res.accepted, true);
  assert.equal(res.nextStage, "showcase");

  console.log("  ✓ Full lifecycle showcase -> flipDown -> shuffle -> ready -> revealed -> showcase passed");
}

// 2. Verify tap gating: taps strictly rejected outside ready stage
{
  console.log("\n2. Testing tap gating (rejected outside ready)...");
  const nonReadyStages: PickFlowStage[] = ["showcase", "flipDown", "shuffle", "revealed"];
  for (const s of nonReadyStages) {
    assert.equal(isTapAcceptedInStage(s), false, `isTapAcceptedInStage should be false for ${s}`);
    const res = transitionPickStage(s, { type: "TAP_SLOT", slotId: "test-slot" });
    assert.equal(res.accepted, false, `Tap must be rejected in ${s}`);
    assert.equal(res.nextStage, s, `Stage must not change on rejected tap in ${s}`);
  }

  // Tap accepted only in ready
  assert.equal(isTapAcceptedInStage("ready"), true, "isTapAcceptedInStage must be true for ready");
  const readyRes = transitionPickStage("ready", { type: "TAP_SLOT", slotId: "test-slot" });
  assert.equal(readyRes.accepted, true);
  assert.equal(readyRes.nextStage, "revealed");
  console.log("  ✓ Taps strictly rejected in showcase, flipDown, shuffle, and revealed; accepted in ready");
}

// 3. Verify invalid transitions are rejected cleanly
{
  console.log("\n3. Testing invalid transitions...");
  const invalidCases: Array<{ from: PickFlowStage; action: "FINISH_FLIP_DOWN" | "FINISH_SHUFFLE" | "START" }> = [
    { from: "showcase", action: "FINISH_FLIP_DOWN" },
    { from: "showcase", action: "FINISH_SHUFFLE" },
    { from: "flipDown", action: "FINISH_SHUFFLE" },
    { from: "flipDown", action: "START" },
    { from: "shuffle", action: "FINISH_FLIP_DOWN" },
    { from: "shuffle", action: "START" },
    { from: "ready", action: "FINISH_SHUFFLE" },
    { from: "ready", action: "FINISH_FLIP_DOWN" },
  ];

  for (const { from, action } of invalidCases) {
    const res = transitionPickStage(from, { type: action });
    assert.equal(res.accepted, false, `Action ${action} should be rejected in ${from}`);
    assert.equal(res.nextStage, from, `Stage must remain ${from}`);
  }
  console.log("  ✓ All invalid transitions safely rejected");
}

// 4. Verify resets from every stage always return to showcase
{
  console.log("\n4. Testing resets from all stages...");
  const allStages: PickFlowStage[] = ["showcase", "flipDown", "shuffle", "ready", "revealed"];
  for (const s of allStages) {
    const res = transitionPickStage(s, { type: "RESET", reason: "manual" });
    assert.equal(res.accepted, true);
    assert.equal(res.nextStage, "showcase", `Reset from ${s} must return to showcase`);
  }
  console.log("  ✓ Resets from all 5 stages return to showcase");
}

// 5. Verify Skip jumps to ready from flipDown and shuffle
{
  console.log("\n5. Testing Skip behavior...");
  const skipFromFlip = transitionPickStage("flipDown", { type: "SKIP" });
  assert.equal(skipFromFlip.accepted, true);
  assert.equal(skipFromFlip.nextStage, "ready", "Skip in flipDown must jump to ready");

  const skipFromShuffle = transitionPickStage("shuffle", { type: "SKIP" });
  assert.equal(skipFromShuffle.accepted, true);
  assert.equal(skipFromShuffle.nextStage, "ready", "Skip in shuffle must jump to ready");

  const skipFromShowcase = transitionPickStage("showcase", { type: "SKIP" });
  assert.equal(skipFromShowcase.accepted, true);
  assert.equal(skipFromShowcase.nextStage, "ready", "Skip in showcase jumps to ready");

  const skipFromReady = transitionPickStage("ready", { type: "SKIP" });
  assert.equal(skipFromReady.accepted, false, "Skip in ready is rejected (already ready)");

  const skipFromRevealed = transitionPickStage("revealed", { type: "SKIP" });
  assert.equal(skipFromRevealed.accepted, true);
  assert.equal(skipFromRevealed.nextStage, "revealed", "Skip in revealed keeps stage revealed");
  console.log("  ✓ Skip correctly jumps to ready from flipDown and shuffle");
}

// 6. Verify reduced motion skips flipDown and shuffle directly to ready
{
  console.log("\n6. Testing reduced motion...");
  const res = transitionPickStage("showcase", { type: "START", reducedMotion: true });
  assert.equal(res.accepted, true);
  assert.equal(res.nextStage, "ready", "Reduced motion START must jump immediately to ready");
  console.log("  ✓ Reduced motion immediately enters ready stage");
}

// 7. Verify button labels follow the stage
{
  console.log("\n7. Testing primary button labels...");
  assert.equal(getPickStageButtonLabel("showcase", "flip-card"), "Shuffle deck");
  assert.equal(getPickStageButtonLabel("flipDown", "flip-card"), "Flipping...");
  assert.equal(getPickStageButtonLabel("shuffle", "flip-card"), "Shuffling...");
  assert.equal(getPickStageButtonLabel("ready", "flip-card"), "Reshuffle");
  assert.equal(getPickStageButtonLabel("revealed", "flip-card"), "Showcase");
  console.log("  ✓ Button labels follow stage properly");
}

// 8. Verify showcase deck has all cards face up with revealedItem matching pool items
{
  console.log("\n8. Testing showcase deck initialization...");
  const sampleItems: PoolItem[] = Array.from({ length: 12 }, (_, i) => ({
    id: `item-${i + 1}`,
    label: `Student ${i + 1}`,
    weight: 1,
  }));
  const showcaseDeck = createShowcaseCardDeck(sampleItems, 1);
  assert.equal(showcaseDeck.length, 12);
  for (let i = 0; i < showcaseDeck.length; i += 1) {
    const card = showcaseDeck[i];
    assert.equal(card.isFlipped, true, `Card ${i} in showcase must be face up`);
    assert.ok(card.revealedItem, `Card ${i} must have a revealed item`);
    assert.equal(card.revealedItem?.id, sampleItems[i].id);
    assert.equal(card.revealedItem?.label, sampleItems[i].label);
  }
  console.log("  ✓ Showcase deck correctly renders every card face up with its name");
}

// 9. Verify flipDown wave schedule is ~1.2s and strictly monotonic
{
  console.log("\n9. Testing flipDown wave timing...");
  for (const n of [2, 12, 30, 50, 60]) {
    const schedule = computeFlipDownWaveSchedule(n, 1200, false);
    assert.equal(schedule.length, n);
    assert.equal(schedule[0].delayMs, 0);
    for (let i = 1; i < schedule.length; i += 1) {
      assert.ok(schedule[i].delayMs >= schedule[i - 1].delayMs, "Delays must be monotonic");
    }
    const maxDelay = schedule[schedule.length - 1].delayMs;
    assert.ok(maxDelay <= 1000, `Max delay ${maxDelay}ms must be <= 1000ms`);
  }
  console.log("  ✓ FlipDown wave schedule verified for N = 2..60");
}

// 10. Verify riffle shuffle plan for N = 2..60
{
  console.log("\n10. Testing riffle shuffle plan...");
  for (const n of [2, 12, 30, 50, 60]) {
    const slotIds = Array.from({ length: n }, (_, i) => `flip-c${i}`);
    const oldOrder = Array.from({ length: n }, (_, i) => i);
    const newOrder = [...oldOrder].reverse();
    const cellPositions = Array.from({ length: n }, (_, i) => ({
      x: (i % 4) * 100,
      y: Math.floor(i / 4) * 120,
      width: 90,
      height: 110,
    }));
    const plan = buildShufflePlan({
      slotIds,
      oldOrder,
      newOrder,
      cellPositions,
      stageSize: { width: 800, height: 600 },
      style: "riffle",
      durationMs: 1400,
      reducedMotion: false,
    });
    assert.equal(plan.style, "riffle");
    assert.ok(plan.durationMs <= 2500, "Duration must be <= 2500ms");
    assert.ok(plan.tickTimesMs.length > 0, "Riffle must generate tick timestamps");
    assert.equal(Object.keys(plan.plansBySlotId).length, n);
    for (const id of slotIds) {
      const p = plan.plansBySlotId[id];
      assert.ok(p, `Plan must exist for ${id}`);
      assert.equal(p.keyframes.x.length, 5);
      assert.equal(p.keyframes.y.length, 5);
      assert.equal(p.keyframes.rotate.length, 5);
      assert.equal(p.keyframes.scale.length, 5);
    }
  }
  console.log("  ✓ Riffle shuffle plan verified for N = 2..60");
}

console.log("\nALL FLIP CARD SHOWCASE & STAGE MACHINE TESTS PASSED!");
