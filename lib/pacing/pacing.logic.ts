// lib/pacing/pacing.logic.ts — Pure functions for drama scaling, timeline resolution, and phase sampling
import type { ModeId } from "@/types";
import { applyPacingEasing, clampUnit } from "./pacing-easing";
import { MODE_PACING_PROFILES } from "./pacing-profiles";
import type {
  DramaLevel,
  ModePacingProfile,
  PhaseSample,
  ResolvedPacingPhase,
  ResolvedPacingTimeline,
} from "./pacing.types";

export const DRAMA_LEVELS: readonly DramaLevel[] = ["quick", "dramatic", "epic"];

export const DEFAULT_DRAMA_LEVEL: DramaLevel = "dramatic";

export const DRAMA_MULTIPLIERS: Record<DramaLevel, number> = {
  quick: 0.5,
  dramatic: 1,
  epic: 1.7,
};

export const DRAMA_LABELS: Record<DramaLevel, string> = {
  quick: "Quick",
  dramatic: "Dramatic",
  epic: "Epic",
};

export function isDramaLevel(value: unknown): value is DramaLevel {
  return value === "quick" || value === "dramatic" || value === "epic";
}

export function getDramaMultiplier(level: DramaLevel): number {
  return DRAMA_MULTIPLIERS[level];
}

export function getScaledDurationMs(
  baseDurationMs: number,
  level: DramaLevel,
  reducedMotion = false
): number {
  if (reducedMotion || baseDurationMs <= 0) {
    return 0;
  }
  return Math.max(0, Math.round(baseDurationMs * DRAMA_MULTIPLIERS[level]));
}

export function getModePacingProfile(modeId: ModeId): ModePacingProfile {
  const profile = MODE_PACING_PROFILES[modeId];
  if (profile) {
    return profile;
  }
  return {
    modeId,
    label: modeId,
    targetDramaticMs: 6000,
    phases: [
      { name: "buildup", baseDurationMs: 5400, easing: "crawl", cue: "riser" },
      { name: "reveal-beat", baseDurationMs: 600, easing: "hold", cue: "silence" },
    ],
  };
}

export function listModePacingProfiles(): ModePacingProfile[] {
  return Object.values(MODE_PACING_PROFILES);
}

export function resolveModePacingTimeline(
  modeId: ModeId,
  level: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): ResolvedPacingTimeline {
  const profile = getModePacingProfile(modeId);
  let cursorMs = 0;

  const phases: ResolvedPacingPhase[] = profile.phases.map((phase) => {
    const durationMs = getScaledDurationMs(
      phase.baseDurationMs,
      level,
      reducedMotion
    );
    const startMs = cursorMs;
    const endMs = startMs + durationMs;
    cursorMs = endMs;

    return {
      name: phase.name,
      baseDurationMs: phase.baseDurationMs,
      durationMs,
      startMs,
      endMs,
      easing: phase.easing,
      cue: phase.cue,
    };
  });

  return {
    modeId: profile.modeId,
    level,
    reducedMotion,
    totalMs: cursorMs,
    phases,
  };
}

export function getPhaseDurationMs(
  timeline: ResolvedPacingTimeline,
  phaseName: string
): number {
  const match = timeline.phases.find((phase) => phase.name === phaseName);
  return match?.durationMs ?? 0;
}

export function getPhaseAtElapsed(
  timeline: ResolvedPacingTimeline,
  elapsedMs: number
): PhaseSample {
  const phases = timeline.phases;
  const fallback: ResolvedPacingPhase = phases[phases.length - 1] ?? {
    name: "complete",
    baseDurationMs: 0,
    durationMs: 0,
    startMs: 0,
    endMs: 0,
    easing: "linear",
  };

  if (timeline.totalMs <= 0 || elapsedMs >= timeline.totalMs) {
    return {
      phaseIndex: Math.max(0, phases.length - 1),
      phase: fallback,
      phaseElapsedMs: fallback.durationMs,
      phaseProgress: 1,
      easedProgress: 1,
    };
  }

  const clamped = Math.max(0, elapsedMs);
  for (let i = 0; i < phases.length; i += 1) {
    const phase = phases[i];
    if (clamped < phase.endMs || i === phases.length - 1) {
      const phaseElapsedMs = Math.max(0, clamped - phase.startMs);
      const rawProgress =
        phase.durationMs > 0 ? clampUnit(phaseElapsedMs / phase.durationMs) : 1;
      return {
        phaseIndex: i,
        phase,
        phaseElapsedMs,
        phaseProgress: rawProgress,
        easedProgress: applyPacingEasing(phase.easing, rawProgress),
      };
    }
  }

  return {
    phaseIndex: Math.max(0, phases.length - 1),
    phase: fallback,
    phaseElapsedMs: fallback.durationMs,
    phaseProgress: 1,
    easedProgress: 1,
  };
}
