// modes/claw-machine/claw-pacing.ts — Drama-scaled Claw Machine phase schedule preserving winner-first and optional slip
import {
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export type ClawPhase =
  | "ready"
  | "drifting"
  | "hovering"
  | "descending"
  | "gripping"
  | "lifting"
  | "wobbling"
  | "slipped"
  | "carrying"
  | "releasing"
  | "reveal-beat"
  | "won";

export interface ClawTimedStep {
  atMs: number;
  phase: ClawPhase;
  durationMs: number;
}

export interface ClawPacingSchedule {
  timeline: ResolvedPacingTimeline;
  didSlip: boolean;
  steps: ClawTimedStep[];
  revealAtMs: number;
}

export function computeClawPacingSchedule(
  didSlip: boolean,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): ClawPacingSchedule {
  const timeline = resolveModePacingTimeline(
    "claw-machine",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      didSlip,
      steps: [],
      revealAtMs: 0,
    };
  }

  const dDrift = getPhaseDurationMs(timeline, "slow-drift");
  const dHover = getPhaseDurationMs(timeline, "hover-aim");
  const dDescent = getPhaseDurationMs(timeline, "descent");
  const dGrip = getPhaseDurationMs(timeline, "grip-hold");
  const dLiftSlip = getPhaseDurationMs(timeline, "lift-and-slip");
  const dCarry = getPhaseDurationMs(timeline, "carry");
  const dRelease = getPhaseDurationMs(timeline, "release");
  const dBeat = getPhaseDurationMs(timeline, "reveal-beat");

  const steps: ClawTimedStep[] = [];
  let cursor = 0;

  const push = (phase: ClawPhase, durationMs: number) => {
    steps.push({ atMs: cursor, phase, durationMs });
    cursor += durationMs;
  };

  push("drifting", dDrift);
  push("hovering", dHover);
  push("descending", dDescent);
  push("gripping", dGrip);

  if (didSlip) {
    const lift1 = Math.round(dLiftSlip * 0.29);
    const slipPause = Math.round(dLiftSlip * 0.25);
    const reDescend = Math.round(dLiftSlip * 0.23);
    const reLift = Math.max(1, dLiftSlip - lift1 - slipPause - reDescend);

    push("wobbling", lift1);
    push("slipped", slipPause);
    push("descending", reDescend);
    push("lifting", reLift);
  } else {
    push("lifting", dLiftSlip);
  }

  push("carrying", dCarry);
  push("releasing", dRelease);
  push("reveal-beat", dBeat);

  return {
    timeline,
    didSlip,
    steps,
    revealAtMs: cursor,
  };
}
