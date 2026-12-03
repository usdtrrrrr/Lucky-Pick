import type { PlinkoImpact } from "./plinko.logic";

export interface PlinkoTrailPoint {
  x: number;
  y: number;
}

export interface PlinkoPegEffect {
  progress: number;
  strength: number;
  dx: number;
  dy: number;
}

export interface PlinkoBallSquash {
  scaleX: number;
  scaleY: number;
  angleDeg: number;
}

export interface ActivePegEntry {
  startedAt: number;
  strength: number;
  dx: number;
  dy: number;
}

export interface ActiveSquashEntry {
  startedAt: number;
  amount: number;
  angleDeg: number;
}

export const PEG_EFFECT_MS = 240;
export const SQUASH_DECAY_MS = 145;

export function normalizeImpactSpeed(speed: number): number {
  return Math.min(1, Math.max(0, (speed - 20) / 380));
}

export function createSquashFromImpact(
  impact: PlinkoImpact,
  simTimeMs: number
): ActiveSquashEntry {
  const normSpeed = normalizeImpactSpeed(impact.speed);
  return {
    startedAt: simTimeMs,
    amount: 0.08 + normSpeed * 0.24,
    angleDeg: (Math.atan2(impact.normalY, impact.normalX) * 180) / Math.PI,
  };
}

export function collectPegEffects(
  activePegs: Map<string, ActivePegEntry>,
  simTimeMs: number
): Record<string, PlinkoPegEffect> {
  const next: Record<string, PlinkoPegEffect> = {};
  for (const [key, entry] of activePegs.entries()) {
    const age = simTimeMs - entry.startedAt;
    if (age >= PEG_EFFECT_MS) {
      activePegs.delete(key);
    } else {
      next[key] = {
        progress: age / PEG_EFFECT_MS,
        strength: entry.strength,
        dx: entry.dx,
        dy: entry.dy,
      };
    }
  }
  return next;
}

export function evaluateBallSquash(
  squash: ActiveSquashEntry | null,
  simTimeMs: number
): { active: ActiveSquashEntry | null; render: PlinkoBallSquash | null } {
  if (!squash) {
    return { active: null, render: null };
  }
  const age = simTimeMs - squash.startedAt;
  if (age >= SQUASH_DECAY_MS) {
    return { active: null, render: null };
  }
  const decay = Math.pow(1 - age / SQUASH_DECAY_MS, 1.5) * squash.amount;
  return {
    active: squash,
    render: {
      scaleX: 1 - decay,
      scaleY: 1 + decay * 0.75,
      angleDeg: squash.angleDeg,
    },
  };
}
