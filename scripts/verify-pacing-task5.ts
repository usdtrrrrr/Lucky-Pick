// scripts/verify-pacing-task5.ts — Verification script for flip-card, gift-box, weighted-draw, coin-dice, and team-splitter pacing timelines
import assert from "node:assert/strict";
import {
  DRAMA_LEVELS,
  resolveModePacingTimeline,
  type DramaLevel,
} from "../lib/pacing";
import { computeFlipCardPacingSchedule } from "../modes/flip-card/flip-card-pacing";
import { computeGiftBoxPacingSchedule } from "../modes/gift-box/gift-box-pacing";
import { computeWeightedDrawPacingSchedule } from "../modes/weighted-draw/weighted-draw-pacing";
import { computeCoinDicePacingSchedule } from "../modes/coin-dice/coin-dice-pacing";
import { computeTeamSplitterPacingSchedule } from "../modes/team-splitter/team-splitter-pacing";

function verifyFlipCard(level: DramaLevel, reduced: boolean) {
  const expected = resolveModePacingTimeline("flip-card", level, reduced);
  const actual = computeFlipCardPacingSchedule(level, reduced);
  assert.equal(actual.totalMs, expected.totalMs, `flip-card ${level} reduced=${reduced} totalMs mismatch`);
  if (!reduced) {
    assert.ok(actual.edgePauseMs > 0, "flip-card must include edge-pause");
    assert.equal(actual.steps.length, 4);
  }
  return actual;
}

function verifyGiftBox(level: DramaLevel, reduced: boolean) {
  const expected = resolveModePacingTimeline("gift-box", level, reduced);
  const actual = computeGiftBoxPacingSchedule(level, reduced);
  assert.equal(actual.totalMs, expected.totalMs, `gift-box ${level} reduced=${reduced} totalMs mismatch`);
  if (!reduced) {
    assert.ok(actual.prePopPauseMs > 0, "gift-box must include pre-pop pause");
    assert.ok(actual.prizeRiseMs > 0, "gift-box must include prize rise");
    assert.equal(actual.steps.length, 5);
  }
  return actual;
}

function verifyWeightedDraw(level: DramaLevel, reduced: boolean) {
  const expected = resolveModePacingTimeline("weighted-draw", level, reduced);
  const actual = computeWeightedDrawPacingSchedule(level, reduced);
  assert.equal(actual.totalMs, expected.totalMs, `weighted-draw ${level} reduced=${reduced} totalMs mismatch`);
  if (!reduced) {
    assert.ok(actual.tubeRiseMs > 0 && actual.preFlipBeatMs > 0, "weighted-draw must include tube rise and pre-flip beat");
    assert.equal(actual.steps.length, 4);
  }
  return actual;
}

function verifyCoinDice(level: DramaLevel, reduced: boolean) {
  const expected = resolveModePacingTimeline("coin-dice", level, reduced);
  const actual = computeCoinDicePacingSchedule(level, reduced);
  assert.equal(actual.totalMs, expected.totalMs, `coin-dice ${level} reduced=${reduced} totalMs mismatch`);
  if (!reduced) {
    assert.ok(actual.finalWobbleMs >= actual.bouncesMs, "coin-dice final wobble should exceed bounces");
    assert.equal(actual.bounceTickAtMs.length, 3);
    assert.equal(actual.wobbleTickAtMs.length, 5);
  }
  return actual;
}

function verifyTeamSplitter(level: DramaLevel, reduced: boolean) {
  const expected = resolveModePacingTimeline("team-splitter", level, reduced);
  const dense = computeTeamSplitterPacingSchedule(28, 4, "dense", level, reduced);
  const comfortable = computeTeamSplitterPacingSchedule(8, 2, "comfortable", level, reduced);

  assert.equal(dense.totalMs, expected.totalMs, `team-splitter dense ${level} reduced=${reduced} totalMs mismatch`);
  assert.equal(comfortable.totalMs, expected.totalMs, `team-splitter comfortable ${level} reduced=${reduced} totalMs mismatch`);

  if (!reduced) {
    assert.equal(dense.events.length, 28);
    assert.equal(comfortable.events.length, 8);
    assert.ok(dense.burstClusterSize >= 3, "dense team splitter should deal in bursts >= 3");

    const insidePause = dense.events.filter(
      (ev) => ev.atMs > dense.pauseStartMs && ev.atMs < dense.pauseEndMs
    );
    assert.equal(insidePause.length, 0, "zero cards dealt during last-card pause window");

    const preFinal = dense.events.filter((ev) => ev.stage !== "final");
    const finalCards = dense.events.filter((ev) => ev.stage === "final");
    assert.equal(finalCards.length, 4, "last card of each team (4 teams) dealt after pause");
    const gapBeforeLastCards =
      finalCards[0].atMs - preFinal[preFinal.length - 1].atMs;
    assert.ok(
      gapBeforeLastCards >= dense.lastCardPauseMs,
      `gap before final team cards (${gapBeforeLastCards}ms) must be >= pause (${dense.lastCardPauseMs}ms)`
    );
  }
  return { dense, comfortable };
}

console.log("=== Task 5 Remaining 5 Modes Pacing Verification ===");
for (const level of DRAMA_LEVELS) {
  const fc = verifyFlipCard(level, false);
  const gb = verifyGiftBox(level, false);
  const wd = verifyWeightedDraw(level, false);
  const cd = verifyCoinDice(level, false);
  const ts = verifyTeamSplitter(level, false);

  console.log(
    `[${level}] flip-card=${fc.totalMs}ms (edge=${fc.edgePauseMs}ms) | gift-box=${gb.totalMs}ms (prePop=${gb.prePopPauseMs}ms) | weighted-draw=${wd.totalMs}ms (tube=${wd.tubeRiseMs}ms, beat=${wd.preFlipBeatMs}ms) | coin-dice=${cd.totalMs}ms (wobble=${cd.finalWobbleMs}ms) | team-splitter=${ts.dense.totalMs}ms (pause=${ts.dense.lastCardPauseMs}ms, burst=${ts.dense.burstClusterSize})`
  );
}

const fcRed = verifyFlipCard("dramatic", true);
const gbRed = verifyGiftBox("dramatic", true);
const wdRed = verifyWeightedDraw("dramatic", true);
const cdRed = verifyCoinDice("dramatic", true);
const tsRed = verifyTeamSplitter("dramatic", true);
console.log(
  `[reducedMotion] flip-card=${fcRed.totalMs}ms gift-box=${gbRed.totalMs}ms weighted-draw=${wdRed.totalMs}ms coin-dice=${cdRed.totalMs}ms team-splitter=${tsRed.dense.totalMs}ms`
);
console.log("ALL TASK 5 ASSERTIONS PASSED");
