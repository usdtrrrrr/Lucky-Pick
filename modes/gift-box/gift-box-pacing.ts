// modes/gift-box/gift-box-pacing.ts — Drama-scaled pacing timeline for escalating shake, pre-pop pause, lid pop + rays, prize rise, and reveal beat
import {
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export type GiftBoxPhase =
  | "ready"
  | "shaking"
  | "pre-pop"
  | "opening"
  | "rising"
  | "beat"
  | "opened";

export interface GiftBoxPacingStep {
  phase: Exclude<GiftBoxPhase, "ready" | "opened">;
  atMs: number;
  durationMs: number;
}

export interface GiftBoxPacingSchedule {
  timeline: ResolvedPacingTimeline;
  shakeMs: number;
  prePopPauseMs: number;
  lidPopMs: number;
  prizeRiseMs: number;
  revealBeatMs: number;
  totalMs: number;
  steps: GiftBoxPacingStep[];
}

export function computeGiftBoxPacingSchedule(
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): GiftBoxPacingSchedule {
  const timeline = resolveModePacingTimeline(
    "gift-box",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      shakeMs: 0,
      prePopPauseMs: 0,
      lidPopMs: 0,
      prizeRiseMs: 0,
      revealBeatMs: 0,
      totalMs: 0,
      steps: [],
    };
  }

  const shakeMs = getPhaseDurationMs(timeline, "build-shake");
  const prePopPauseMs = getPhaseDurationMs(timeline, "pre-pop-pause");
  const lidPopMs = getPhaseDurationMs(timeline, "lid-pop-rays");
  const prizeRiseMs = getPhaseDurationMs(timeline, "prize-rise");
  const revealBeatMs = getPhaseDurationMs(timeline, "reveal-beat");

  let cursor = 0;
  const steps: GiftBoxPacingStep[] = [
    { phase: "shaking", atMs: cursor, durationMs: shakeMs },
    { phase: "pre-pop", atMs: (cursor += shakeMs), durationMs: prePopPauseMs },
    { phase: "opening", atMs: (cursor += prePopPauseMs), durationMs: lidPopMs },
    { phase: "rising", atMs: (cursor += lidPopMs), durationMs: prizeRiseMs },
    { phase: "beat", atMs: (cursor += prizeRiseMs), durationMs: revealBeatMs },
  ];

  return {
    timeline,
    shakeMs,
    prePopPauseMs,
    lidPopMs,
    prizeRiseMs,
    revealBeatMs,
    totalMs: timeline.totalMs,
    steps,
  };
}
