// lib/pacing/pacing-easing.ts — Pure easing curves including long-tail crawl deceleration for pick reveals
import type { PacingEasingName } from "./pacing.types";

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function easeLinear(t: number): number {
  return clampUnit(t);
}

export function easeInCubic(t: number): number {
  const u = clampUnit(t);
  return u * u * u;
}

export function easeOutCubic(t: number): number {
  const u = clampUnit(t);
  return 1 - Math.pow(1 - u, 3);
}

export function easeInOutCubic(t: number): number {
  const u = clampUnit(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/**
 * Long final deceleration curve: builds briskly up front then crawls through the last 40%
 * (remaining delta over [0.6, 1.0] is ~1.6% of total change).
 */
export function easeCrawl(t: number): number {
  const u = clampUnit(t);
  return 1 - Math.pow(1 - u, 4.5);
}

export function easeHold(t: number): number {
  return clampUnit(t) >= 1 ? 1 : 0;
}

export function easeSpringPop(t: number): number {
  const u = clampUnit(t);
  if (u === 0 || u === 1) return u;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * c4) + 1;
}

export function applyPacingEasing(easing: PacingEasingName, t: number): number {
  switch (easing) {
    case "linear":
      return easeLinear(t);
    case "easeIn":
      return easeInCubic(t);
    case "easeOut":
      return easeOutCubic(t);
    case "easeInOut":
      return easeInOutCubic(t);
    case "crawl":
      return easeCrawl(t);
    case "hold":
      return easeHold(t);
    case "springPop":
      return easeSpringPop(t);
  }
}
