// modes/flip-card/flip-card-pacing.ts — Drama-scaled pacing timeline for slow lift, edge-on pause, turn reveal, and reveal beat
import {
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export type FlipCardPhase =
  | "ready"
  | "lifting"
  | "edge-pause"
  | "turning"
  | "beat"
  | "revealed";

export interface FlipCardPacingStep {
  phase: Exclude<FlipCardPhase, "ready" | "revealed">;
  atMs: number;
  durationMs: number;
}

export interface FlipCardPacingSchedule {
  timeline: ResolvedPacingTimeline;
  liftMs: number;
  edgePauseMs: number;
  turnMs: number;
  revealBeatMs: number;
  totalMs: number;
  steps: FlipCardPacingStep[];
}

export function computeFlipCardPacingSchedule(
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): FlipCardPacingSchedule {
  const timeline = resolveModePacingTimeline(
    "flip-card",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      liftMs: 0,
      edgePauseMs: 0,
      turnMs: 0,
      revealBeatMs: 0,
      totalMs: 0,
      steps: [],
    };
  }

  const liftMs = getPhaseDurationMs(timeline, "slow-lift");
  const edgePauseMs = getPhaseDurationMs(timeline, "edge-pause");
  const turnMs = getPhaseDurationMs(timeline, "turn-reveal");
  const revealBeatMs = getPhaseDurationMs(timeline, "reveal-beat");

  const steps: FlipCardPacingStep[] = [
    { phase: "lifting", atMs: 0, durationMs: liftMs },
    { phase: "edge-pause", atMs: liftMs, durationMs: edgePauseMs },
    { phase: "turning", atMs: liftMs + edgePauseMs, durationMs: turnMs },
    {
      phase: "beat",
      atMs: liftMs + edgePauseMs + turnMs,
      durationMs: revealBeatMs,
    },
  ];

  return {
    timeline,
    liftMs,
    edgePauseMs,
    turnMs,
    revealBeatMs,
    totalMs: timeline.totalMs,
    steps,
  };
}
