// scripts/verify-flip-card-ripple.ts — Verify outward ripple ordering, 3s cap, item coverage, and presentationDelayMs
import assert from "node:assert/strict";
import { DRAMA_LEVELS } from "../lib/pacing";
import {
  computeRippleOrder,
  computeRippleSchedule,
  MAX_RIPPLE_WAVE_MS,
  POST_RIPPLE_HOLD_MS,
} from "../lib/pick/reveal-ripple";
import {
  assignRemainingCardItems,
  createShuffledCardDeck,
} from "../modes/flip-card/flip-card.logic";
import type { PoolItem } from "../types";

console.log("=== Task C Verification: Flip Card Outward Ripple & presentationDelayMs ===");

let totalSchedulesChecked = 0;

for (const n of [2, 3, 6, 12, 24, 30, 50, 60]) {
  const columns = n <= 12 ? 4 : n <= 30 ? 6 : 10;
  const items: PoolItem[] = Array.from({ length: n }, (_, i) => ({
    id: `item-${i + 1}`,
    label: `Student ${i + 1}`,
    weight: 1,
  }));
  const deck = createShuffledCardDeck(items, 1, () => 0.37);

  for (const winnerIndex of [0, Math.floor(n / 2), n - 1]) {
    const order = computeRippleOrder(winnerIndex, columns, n);
    assert.equal(order.length, n - 1, `[N=${n}] Expected ${n - 1} steps, got ${order.length}`);

    const seenIndices = new Set(order.map((s) => s.index));
    assert(!seenIndices.has(winnerIndex), `[N=${n}] Winner index leaked into ripple`);
    assert.equal(seenIndices.size, n - 1, `[N=${n}] Duplicate indices in ripple`);

    for (let i = 1; i < order.length; i += 1) {
      assert(
        order[i].distance + 1e-6 >= order[i - 1].distance,
        `[N=${n}] Ripple distance decreased at step ${i}`
      );
    }

    for (const level of DRAMA_LEVELS) {
      const sched = computeRippleSchedule({
        winnerIndex,
        columns,
        totalCount: n,
        dramaLevel: level,
        reducedMotion: false,
        revealRestEnabled: true,
      });
      assert.equal(sched.steps.length, n - 1);
      assert(sched.waveTotalMs <= MAX_RIPPLE_WAVE_MS, `Wave exceeded 3000ms cap: ${sched.waveTotalMs}`);
      assert.equal(sched.presentationDelayMs, sched.waveTotalMs + POST_RIPPLE_HOLD_MS);
      for (let i = 1; i < sched.steps.length; i += 1) {
        assert(sched.steps[i].delayMs >= sched.steps[i - 1].delayMs, "Delays must be nondecreasing");
      }
      totalSchedulesChecked += 1;
    }

    const offSched = computeRippleSchedule({
      winnerIndex,
      columns,
      totalCount: n,
      dramaLevel: "dramatic",
      reducedMotion: false,
      revealRestEnabled: false,
    });
    assert.equal(offSched.steps.length, 0);
    assert.equal(offSched.waveTotalMs, 0);
    assert.equal(offSched.presentationDelayMs, 0);

    const reducedSched = computeRippleSchedule({
      winnerIndex,
      columns,
      totalCount: n,
      dramaLevel: "epic",
      reducedMotion: true,
      revealRestEnabled: true,
    });
    assert.equal(reducedSched.steps.length, n - 1);
    assert.equal(reducedSched.waveTotalMs, 0);
    assert.equal(reducedSched.presentationDelayMs, POST_RIPPLE_HOLD_MS);
    assert(reducedSched.steps.every((s) => s.delayMs === 0));

    const winnerSlot = deck[winnerIndex];
    const winnerItem = items[winnerIndex];
    const assigned = assignRemainingCardItems(deck, items, winnerSlot.slotId, winnerItem, () => 0.42);
    const assignedIds = Object.values(assigned).map((x) => x.id);
    assert.equal(assignedIds.length, n - 1);
    assert(!assigned[winnerSlot.slotId]);
    assert.equal(new Set(assignedIds).size, n - 1);
    assert(!assignedIds.includes(winnerItem.id));
  }

  const epicSample = computeRippleSchedule({
    winnerIndex: Math.floor(n / 2),
    columns,
    totalCount: n,
    dramaLevel: "epic",
    reducedMotion: false,
    revealRestEnabled: true,
  });
  console.log(
    `[N=${String(n).padStart(2)} cols=${String(columns).padStart(2)}] covers=${n - 1}/${n - 1} nondecreasing=true | epicWave=${epicSample.waveTotalMs}ms <= 3000ms | modalDelay=${epicSample.presentationDelayMs}ms PASS`
  );
}

console.log(`ALL FLIP CARD RIPPLE ASSERTIONS PASSED (${totalSchedulesChecked} drama schedules verified)`);
