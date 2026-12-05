// modes/duck-race/duck-race-pacing.ts — Drama-scaled Duck Race timeline with 3-2-1-GO countdown, final-10% slow-mo, and ~1.5s photo-finish freeze
import {
  clampUnit as clampPacingUnit,
  DEFAULT_DRAMA_LEVEL,
  easeCrawl,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export const DUCK_SLOW_MO_PROGRESS = 0.9;

export type CountdownStepValue = 3 | 2 | 1 | "GO";

export interface DuckRacePacingSchedule {
  timeline: ResolvedPacingTimeline;
  countdownMs: number;
  countdownStepOffsetsMs: ReadonlyArray<{ atMs: number; value: CountdownStepValue }>;
  mainRaceMs: number;
  slowMoMs: number;
  raceDurationMs: number;
  photoFinishMs: number;
  revealBeatMs: number;
  totalMs: number;
}

export interface DuckRaceTimeSample {
  progress: number;
  isSlowMotion: boolean;
  isComplete: boolean;
}

export function computeDuckRacePacingSchedule(
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): DuckRacePacingSchedule {
  const timeline = resolveModePacingTimeline(
    "duck-race",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      countdownMs: 0,
      countdownStepOffsetsMs: [],
      mainRaceMs: 0,
      slowMoMs: 0,
      raceDurationMs: 0,
      photoFinishMs: 0,
      revealBeatMs: 0,
      totalMs: 0,
    };
  }

  const countdownMs = getPhaseDurationMs(timeline, "countdown");
  const mainRaceMs = getPhaseDurationMs(timeline, "main-race");
  const slowMoMs = getPhaseDurationMs(timeline, "final-stretch-slowmo");
  const photoFinishMs = getPhaseDurationMs(timeline, "photo-finish-freeze");
  const revealBeatMs = getPhaseDurationMs(timeline, "reveal-beat");

  const t2 = Math.round(countdownMs * 0.27);
  const t1 = Math.round(countdownMs * 0.54);
  const tGo = Math.round(countdownMs * 0.81);

  return {
    timeline,
    countdownMs,
    countdownStepOffsetsMs: [
      { atMs: 0, value: 3 },
      { atMs: t2, value: 2 },
      { atMs: t1, value: 1 },
      { atMs: tGo, value: "GO" },
    ],
    mainRaceMs,
    slowMoMs,
    raceDurationMs: mainRaceMs + slowMoMs,
    photoFinishMs,
    revealBeatMs,
    totalMs: timeline.totalMs,
  };
}

export function sampleDuckRaceProgressAtElapsed(
  schedule: DuckRacePacingSchedule,
  raceElapsedMs: number
): DuckRaceTimeSample {
  if (schedule.raceDurationMs <= 0 || raceElapsedMs >= schedule.raceDurationMs) {
    return {
      progress: 1,
      isSlowMotion: false,
      isComplete: true,
    };
  }

  const clamped = Math.max(0, raceElapsedMs);
  if (clamped < schedule.mainRaceMs && schedule.mainRaceMs > 0) {
    const p = clampPacingUnit(clamped / schedule.mainRaceMs);
    return {
      progress: p * DUCK_SLOW_MO_PROGRESS,
      isSlowMotion: false,
      isComplete: false,
    };
  }

  const slowElapsed = clamped - schedule.mainRaceMs;
  const pSlow = schedule.slowMoMs > 0 ? clampPacingUnit(slowElapsed / schedule.slowMoMs) : 1;
  // Blend linear + slight crawl on final 10% so photo finish stays legible without stalling
  const shapedSlow = 0.65 * pSlow + 0.35 * easeCrawl(pSlow);
  const progress =
    DUCK_SLOW_MO_PROGRESS + shapedSlow * (1 - DUCK_SLOW_MO_PROGRESS);

  return {
    progress: clampPacingUnit(progress),
    isSlowMotion: true,
    isComplete: false,
  };
}
