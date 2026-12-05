// lib/pacing/pacing-profiles.ts — Dramatic phase profiles for all 12 pick modes
import type { ModeId } from "@/types";
import type { ModePacingProfile } from "./pacing.types";

export const MODE_PACING_PROFILES: Record<ModeId, ModePacingProfile> = {
  "spin-wheel": {
    modeId: "spin-wheel",
    label: "Spin Wheel",
    targetDramaticMs: 10000,
    phases: [
      { name: "wind-up", baseDurationMs: 450, easing: "easeInOut" },
      { name: "fast-spin", baseDurationMs: 2600, easing: "easeOut", cue: "riser" },
      { name: "slowdown", baseDurationMs: 4150, easing: "crawl", cue: "tick" },
      { name: "last-slice-crawl", baseDurationMs: 2200, easing: "crawl", cue: "tick" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "slot-machine": {
    modeId: "slot-machine",
    label: "Slot Machine",
    targetDramaticMs: 9000,
    phases: [
      { name: "lever-pull", baseDurationMs: 400, easing: "easeOut" },
      { name: "reel-1-stop", baseDurationMs: 1600, easing: "easeOut", cue: "tick" },
      { name: "reel-2-stop", baseDurationMs: 1800, easing: "easeOut", cue: "tick" },
      { name: "reel-3-crawl", baseDurationMs: 4600, easing: "crawl", cue: "riser" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  plinko: {
    modeId: "plinko",
    label: "Plinko",
    targetDramaticMs: 8000,
    phases: [
      { name: "drop-normal", baseDurationMs: 4800, easing: "linear", cue: "tick" },
      { name: "final-rows-slowmo", baseDurationMs: 2600, easing: "crawl", cue: "riser" },
      { name: "settle-hold", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "duck-race": {
    modeId: "duck-race",
    label: "Duck Race",
    targetDramaticMs: 16000,
    phases: [
      { name: "countdown", baseDurationMs: 2200, easing: "linear", cue: "tick" },
      { name: "main-race", baseDurationMs: 9200, easing: "easeInOut", cue: "riser" },
      { name: "final-stretch-slowmo", baseDurationMs: 2500, easing: "crawl", cue: "drumroll" },
      { name: "photo-finish-freeze", baseDurationMs: 1500, easing: "hold", cue: "tick" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "hot-potato": {
    modeId: "hot-potato",
    label: "Hot Potato",
    targetDramaticMs: 12000,
    phases: [
      { name: "opening-passes", baseDurationMs: 2400, easing: "easeIn", cue: "tick" },
      { name: "frenzy-passes", baseDurationMs: 5200, easing: "linear", cue: "pulse" },
      { name: "final-three-passes", baseDurationMs: 3800, easing: "crawl", cue: "drumroll" },
      { name: "explosion-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "claw-machine": {
    modeId: "claw-machine",
    label: "Claw Machine",
    targetDramaticMs: 11000,
    phases: [
      { name: "slow-drift", baseDurationMs: 1800, easing: "easeInOut" },
      { name: "hover-aim", baseDurationMs: 1000, easing: "hold" },
      { name: "descent", baseDurationMs: 1400, easing: "easeIn", cue: "tick" },
      { name: "grip-hold", baseDurationMs: 1000, easing: "hold", cue: "tick" },
      { name: "lift-and-slip", baseDurationMs: 3100, easing: "crawl", cue: "riser" },
      { name: "carry", baseDurationMs: 1400, easing: "easeInOut", cue: "drumroll" },
      { name: "release", baseDurationMs: 700, easing: "easeOut", cue: "tick" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "flip-card": {
    modeId: "flip-card",
    label: "Flip Card",
    targetDramaticMs: 5000,
    phases: [
      { name: "slow-lift", baseDurationMs: 1400, easing: "easeInOut", cue: "tick" },
      { name: "edge-pause", baseDurationMs: 1500, easing: "hold", cue: "pulse" },
      { name: "turn-reveal", baseDurationMs: 1500, easing: "crawl", cue: "drumroll" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "gift-box": {
    modeId: "gift-box",
    label: "Gift Box",
    targetDramaticMs: 6000,
    phases: [
      { name: "build-shake", baseDurationMs: 1600, easing: "easeIn", cue: "tick" },
      { name: "pre-pop-pause", baseDurationMs: 900, easing: "hold", cue: "pulse" },
      { name: "lid-pop-rays", baseDurationMs: 1500, easing: "easeOut", cue: "riser" },
      { name: "prize-rise", baseDurationMs: 1400, easing: "crawl", cue: "drumroll" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "weighted-draw": {
    modeId: "weighted-draw",
    label: "Weighted Draw",
    targetDramaticMs: 9000,
    phases: [
      { name: "tumble", baseDurationMs: 4100, easing: "easeInOut", cue: "tick" },
      { name: "tube-rise", baseDurationMs: 3500, easing: "crawl", cue: "riser" },
      { name: "pre-flip-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
      { name: "nameplate-flip", baseDurationMs: 800, easing: "springPop", cue: "win" },
    ],
  },
  "coin-dice": {
    modeId: "coin-dice",
    label: "Coin / Dice",
    targetDramaticMs: 6000,
    phases: [
      { name: "toss", baseDurationMs: 1800, easing: "easeOut", cue: "riser" },
      { name: "bounces", baseDurationMs: 1400, easing: "easeInOut", cue: "tick" },
      { name: "final-wobble", baseDurationMs: 2200, easing: "crawl", cue: "drumroll" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "digit-roller": {
    modeId: "digit-roller",
    label: "Digit Roller",
    targetDramaticMs: 9000,
    phases: [
      { name: "board-spinup", baseDurationMs: 700, easing: "easeIn", cue: "tick" },
      { name: "leading-digits-lock", baseDurationMs: 3900, easing: "easeOut", cue: "tick" },
      { name: "final-digit-crawl", baseDurationMs: 3800, easing: "crawl", cue: "riser" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
  "team-splitter": {
    modeId: "team-splitter",
    label: "Team Splitter",
    targetDramaticMs: 12000,
    phases: [
      { name: "deal-opening", baseDurationMs: 3200, easing: "easeOut", cue: "tick" },
      { name: "deal-bursts", baseDurationMs: 4200, easing: "linear", cue: "riser" },
      { name: "last-card-pause", baseDurationMs: 2500, easing: "hold", cue: "drumroll" },
      { name: "final-cards-deal", baseDurationMs: 1500, easing: "easeOut", cue: "tick" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  },
};
