// modes/weighted-draw/weighted-draw-pacing.ts — Drama-scaled pacing timeline for lottery blower tumble, slow tube rise, pre-flip beat, and nameplate flip
import {
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export type WeightedDrawPhase =
  | "ready"
  | "tumble"
  | "tube-rise"
  | "pre-flip-beat"
  | "nameplate-flip"
  | "complete";

export interface WeightedDrawPacingStep {
  phase: Exclude<WeightedDrawPhase, "ready" | "complete">;
  atMs: number;
  durationMs: number;
}

export interface WeightedDrawPacingSchedule {
  timeline: ResolvedPacingTimeline;
  tumbleMs: number;
  tubeRiseMs: number;
  preFlipBeatMs: number;
  nameplateFlipMs: number;
  totalMs: number;
  steps: WeightedDrawPacingStep[];
}

export function computeWeightedDrawPacingSchedule(
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): WeightedDrawPacingSchedule {
  const timeline = resolveModePacingTimeline(
    "weighted-draw",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      tumbleMs: 0,
      tubeRiseMs: 0,
      preFlipBeatMs: 0,
      nameplateFlipMs: 0,
      totalMs: 0,
      steps: [],
    };
  }

  const tumbleMs = getPhaseDurationMs(timeline, "tumble");
  const tubeRiseMs = getPhaseDurationMs(timeline, "tube-rise");
  const preFlipBeatMs = getPhaseDurationMs(timeline, "pre-flip-beat");
  const nameplateFlipMs = getPhaseDurationMs(timeline, "nameplate-flip");

  let cursor = 0;
  const steps: WeightedDrawPacingStep[] = [
    { phase: "tumble", atMs: cursor, durationMs: tumbleMs },
    { phase: "tube-rise", atMs: (cursor += tumbleMs), durationMs: tubeRiseMs },
    {
      phase: "pre-flip-beat",
      atMs: (cursor += tubeRiseMs),
      durationMs: preFlipBeatMs,
    },
    {
      phase: "nameplate-flip",
      atMs: (cursor += preFlipBeatMs),
      durationMs: nameplateFlipMs,
    },
  ];

  return {
    timeline,
    tumbleMs,
    tubeRiseMs,
    preFlipBeatMs,
    nameplateFlipMs,
    totalMs: timeline.totalMs,
    steps,
  };
}
