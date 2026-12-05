// modes/spin-wheel/spin-wheel-pacing.ts — Pure phase-driven angular curve sampler for Spin Wheel pacing
import {
  applyPacingEasing,
  clampUnit,
  easeCrawl,
  getPhaseDurationMs,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export interface WheelPacingSample {
  rotation: number;
  phaseName: string;
  isComplete: boolean;
}

const WIND_UP_PULLBACK_DEG = 14;

/**
 * Samples the wheel angle at `elapsedMs` along a resolved `spin-wheel` timeline:
 * - wind-up: brief counter-rotation pullback
 * - fast-spin: brisk launch to ~74% of angular delta
 * - slowdown: long exponential crawl from ~74% to ~97.5%
 * - last-slice-crawl: slow crawl across the boundary with one slight near-miss tick-over
 * - reveal-beat: silent hold at targetRotation before winner modal
 */
export function sampleWheelRotationAtElapsed(
  startRotation: number,
  targetRotation: number,
  winningSliceSweepDeg: number,
  timeline: ResolvedPacingTimeline,
  elapsedMs: number
): WheelPacingSample {
  const totalDelta = targetRotation - startRotation;
  if (timeline.totalMs <= 0 || elapsedMs >= timeline.totalMs) {
    return {
      rotation: targetRotation,
      phaseName: "reveal-beat",
      isComplete: true,
    };
  }

  const clampedMs = Math.max(0, elapsedMs);
  const dWind = getPhaseDurationMs(timeline, "wind-up");
  const dFast = getPhaseDurationMs(timeline, "fast-spin");
  const dSlow = getPhaseDurationMs(timeline, "slowdown");
  const dLast = getPhaseDurationMs(timeline, "last-slice-crawl");

  const tFastStart = dWind;
  const tSlowStart = tFastStart + dFast;
  const tLastStart = tSlowStart + dSlow;
  const tBeatStart = tLastStart + dLast;

  const fastEndFrac = 0.74;
  const slowEndFrac = 0.975;

  if (clampedMs < tFastStart && dWind > 0) {
    const p = clampUnit(clampedMs / dWind);
    const pullback = -WIND_UP_PULLBACK_DEG * Math.sin(p * Math.PI * 0.65);
    return {
      rotation: startRotation + pullback,
      phaseName: "wind-up",
      isComplete: false,
    };
  }

  const windOffset = dWind > 0 ? -WIND_UP_PULLBACK_DEG * Math.sin(Math.PI * 0.65) : 0;

  if (clampedMs < tSlowStart && dFast > 0) {
    const p = clampUnit((clampedMs - tFastStart) / dFast);
    const eased = applyPacingEasing("easeOut", p);
    const startAngle = startRotation + windOffset;
    const endAngle = startRotation + totalDelta * fastEndFrac;
    return {
      rotation: startAngle + (endAngle - startAngle) * eased,
      phaseName: "fast-spin",
      isComplete: false,
    };
  }

  if (clampedMs < tLastStart && dSlow > 0) {
    const p = clampUnit((clampedMs - tSlowStart) / dSlow);
    const eased = easeCrawl(p);
    const frac = fastEndFrac + (slowEndFrac - fastEndFrac) * eased;
    return {
      rotation: startRotation + totalDelta * frac,
      phaseName: "slowdown",
      isComplete: false,
    };
  }

  if (clampedMs < tBeatStart && dLast > 0) {
    const p = clampUnit((clampedMs - tLastStart) / dLast);
    const eased = easeCrawl(p);
    const frac = slowEndFrac + (1 - slowEndFrac) * eased;
    // Slight flapper tick-over peak at p~0.55 then settling back to exact landing angle
    const tickOverDeg =
      Math.min(4.5, Math.max(1.2, winningSliceSweepDeg * 0.12)) *
      Math.sin(p * Math.PI);
    return {
      rotation: startRotation + totalDelta * frac + tickOverDeg,
      phaseName: "last-slice-crawl",
      isComplete: false,
    };
  }

  return {
    rotation: targetRotation,
    phaseName: "reveal-beat",
    isComplete: false,
  };
}
