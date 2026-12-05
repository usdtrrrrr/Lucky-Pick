// modes/plinko/plinko-pacing.ts — Playback time-scale curve for Plinko (normal drop, ~0.35x last-two-row slow-mo, settle hold)
import {
  clampUnit,
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";
import type { PlinkoDropPlan } from "./plinko.logic";
import { PLINKO_PEG_END_Y, PLINKO_PEG_START_Y } from "./plinko.types";

export const PLINKO_SLOWMO_RELATIVE_SCALE = 0.35;

export interface PlinkoPlaybackSchedule {
  timeline: ResolvedPacingTimeline;
  splitSimTimeMs: number;
  recordedDurationMs: number;
  slowZoneYNorm: number;
  normalRealDurationMs: number;
  slowmoRealDurationMs: number;
  settleHoldMs: number;
  totalPlaybackMs: number;
  normalTimeScale: number;
  slowmoTimeScale: number;
}

export interface PlinkoPlaybackSample {
  simTimeMs: number;
  phaseName: "drop-normal" | "final-rows-slowmo" | "settle-hold";
  isSlowMotion: boolean;
  isComplete: boolean;
}

export function getLastTwoPegRowsYNorm(pegRows: number): number {
  const rows = Math.max(2, pegRows);
  const rowIndex = Math.max(0, rows - 2);
  return PLINKO_PEG_START_Y + (rowIndex / (rows - 1)) * (PLINKO_PEG_END_Y - PLINKO_PEG_START_Y);
}

export function computePlinkoPlaybackSchedule(
  plan: Pick<PlinkoDropPlan, "frames" | "geometry">,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): PlinkoPlaybackSchedule {
  const timeline = resolveModePacingTimeline("plinko", dramaLevel, reducedMotion);
  const lastFrame = plan.frames[plan.frames.length - 1];
  const recordedDurationMs = lastFrame?.tMs ?? 0;
  const slowZoneYNorm = getLastTwoPegRowsYNorm(plan.geometry.pegRows);

  if (timeline.totalMs <= 0 || recordedDurationMs <= 0 || plan.frames.length < 2) {
    return {
      timeline,
      splitSimTimeMs: recordedDurationMs,
      recordedDurationMs,
      slowZoneYNorm,
      normalRealDurationMs: 0,
      slowmoRealDurationMs: 0,
      settleHoldMs: 0,
      totalPlaybackMs: 0,
      normalTimeScale: 1,
      slowmoTimeScale: PLINKO_SLOWMO_RELATIVE_SCALE,
    };
  }

  const splitFrame = plan.frames.find((frame) => frame.y >= slowZoneYNorm);
  const splitSimTimeMs = splitFrame
    ? Math.min(Math.max(splitFrame.tMs / recordedDurationMs, 0.25), 0.88) *
      recordedDurationMs
    : recordedDurationMs * 0.65;
  const simNormalMs = Math.max(1, splitSimTimeMs);
  const simSlowMs = Math.max(1, recordedDurationMs - splitSimTimeMs);

  const dNormalBase = getPhaseDurationMs(timeline, "drop-normal");
  const dSlowBase = getPhaseDurationMs(timeline, "final-rows-slowmo");
  const settleHoldMs = getPhaseDurationMs(timeline, "settle-hold");
  const activeRealMs = Math.max(1, dNormalBase + dSlowBase);

  // Enforce slowmoTimeScale / normalTimeScale === 0.35 while matching timeline active duration
  const weightedSlow = simSlowMs / PLINKO_SLOWMO_RELATIVE_SCALE;
  const normalShare = simNormalMs / (simNormalMs + weightedSlow);
  const normalRealDurationMs = Math.round(activeRealMs * normalShare);
  const slowmoRealDurationMs = Math.max(1, activeRealMs - normalRealDurationMs);

  return {
    timeline,
    splitSimTimeMs,
    recordedDurationMs,
    slowZoneYNorm,
    normalRealDurationMs,
    slowmoRealDurationMs,
    settleHoldMs,
    totalPlaybackMs: normalRealDurationMs + slowmoRealDurationMs + settleHoldMs,
    normalTimeScale: simNormalMs / Math.max(1, normalRealDurationMs),
    slowmoTimeScale: simSlowMs / slowmoRealDurationMs,
  };
}

export function samplePlinkoPlaybackAtElapsed(
  schedule: PlinkoPlaybackSchedule,
  elapsedMs: number
): PlinkoPlaybackSample {
  if (schedule.totalPlaybackMs <= 0 || elapsedMs >= schedule.totalPlaybackMs) {
    return {
      simTimeMs: schedule.recordedDurationMs,
      phaseName: "settle-hold",
      isSlowMotion: false,
      isComplete: true,
    };
  }

  const clamped = Math.max(0, elapsedMs);
  if (clamped < schedule.normalRealDurationMs && schedule.normalRealDurationMs > 0) {
    const p = clampUnit(clamped / schedule.normalRealDurationMs);
    return {
      simTimeMs: p * schedule.splitSimTimeMs,
      phaseName: "drop-normal",
      isSlowMotion: false,
      isComplete: false,
    };
  }

  const slowEndMs = schedule.normalRealDurationMs + schedule.slowmoRealDurationMs;
  if (clamped < slowEndMs && schedule.slowmoRealDurationMs > 0) {
    const p = clampUnit((clamped - schedule.normalRealDurationMs) / schedule.slowmoRealDurationMs);
    return {
      simTimeMs:
        schedule.splitSimTimeMs +
        p * (schedule.recordedDurationMs - schedule.splitSimTimeMs),
      phaseName: "final-rows-slowmo",
      isSlowMotion: true,
      isComplete: false,
    };
  }

  return {
    simTimeMs: schedule.recordedDurationMs,
    phaseName: "settle-hold",
    isSlowMotion: false,
    isComplete: false,
  };
}
