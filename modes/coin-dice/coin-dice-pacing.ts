// modes/coin-dice/coin-dice-pacing.ts — Drama-scaled pacing timeline for 3D toss, felt bounces, long final wobble, and reveal beat
import {
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export type CoinDicePhase =
  | "ready"
  | "tumbling"
  | "bouncing"
  | "wobbling"
  | "beat"
  | "settled";

export interface CoinDicePacingStep {
  phase: Exclude<CoinDicePhase, "ready" | "settled">;
  atMs: number;
  durationMs: number;
}

export interface CoinDicePacingSchedule {
  timeline: ResolvedPacingTimeline;
  tossMs: number;
  bouncesMs: number;
  finalWobbleMs: number;
  revealBeatMs: number;
  bounceTickAtMs: number[];
  wobbleTickAtMs: number[];
  totalMs: number;
  steps: CoinDicePacingStep[];
}

export function computeCoinDicePacingSchedule(
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): CoinDicePacingSchedule {
  const timeline = resolveModePacingTimeline(
    "coin-dice",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      tossMs: 0,
      bouncesMs: 0,
      finalWobbleMs: 0,
      revealBeatMs: 0,
      bounceTickAtMs: [],
      wobbleTickAtMs: [],
      totalMs: 0,
      steps: [],
    };
  }

  const tossMs = getPhaseDurationMs(timeline, "toss");
  const bouncesMs = getPhaseDurationMs(timeline, "bounces");
  const finalWobbleMs = getPhaseDurationMs(timeline, "final-wobble");
  const revealBeatMs = getPhaseDurationMs(timeline, "reveal-beat");

  let cursor = 0;
  const bouncesStart = (cursor += tossMs);
  const wobbleStart = (cursor += bouncesMs);
  const beatStart = (cursor += finalWobbleMs);

  const steps: CoinDicePacingStep[] = [
    { phase: "tumbling", atMs: 0, durationMs: tossMs },
    { phase: "bouncing", atMs: bouncesStart, durationMs: bouncesMs },
    { phase: "wobbling", atMs: wobbleStart, durationMs: finalWobbleMs },
    { phase: "beat", atMs: beatStart, durationMs: revealBeatMs },
  ];

  // Three crisp felt bounce impacts inside the bounce window
  const bounceTickAtMs = [
    bouncesStart,
    Math.round(bouncesStart + bouncesMs * 0.44),
    Math.round(bouncesStart + bouncesMs * 0.78),
  ];

  // Five widening wobble ticks settling into final stillness before reveal-beat
  const wobbleTickAtMs = [0.06, 0.22, 0.42, 0.65, 0.88].map((fraction) =>
    Math.round(wobbleStart + finalWobbleMs * fraction)
  );

  return {
    timeline,
    tossMs,
    bouncesMs,
    finalWobbleMs,
    revealBeatMs,
    bounceTickAtMs,
    wobbleTickAtMs,
    totalMs: timeline.totalMs,
    steps,
  };
}
