// lib/pacing/pacing.types.ts — Shared TypeScript contracts for mode pacing profiles, drama levels, and audio cues
import type { ModeId } from "@/types";

export type DramaLevel = "quick" | "dramatic" | "epic";

export type PacingEasingName =
  | "linear"
  | "easeIn"
  | "easeOut"
  | "easeInOut"
  | "crawl"
  | "hold"
  | "springPop";

export type PacingAudioCue =
  | "tick"
  | "riser"
  | "pulse"
  | "silence"
  | "drumroll"
  | "win";

export interface PacingPhaseSpec {
  name: string;
  baseDurationMs: number;
  easing: PacingEasingName;
  cue?: PacingAudioCue;
}

export interface ModePacingProfile {
  modeId: ModeId;
  label: string;
  targetDramaticMs: number;
  phases: readonly PacingPhaseSpec[];
}

export interface ResolvedPacingPhase {
  name: string;
  baseDurationMs: number;
  durationMs: number;
  startMs: number;
  endMs: number;
  easing: PacingEasingName;
  cue?: PacingAudioCue;
}

export interface ResolvedPacingTimeline {
  modeId: ModeId;
  level: DramaLevel;
  reducedMotion: boolean;
  totalMs: number;
  phases: readonly ResolvedPacingPhase[];
}

export interface PhaseSample {
  phaseIndex: number;
  phase: ResolvedPacingPhase;
  phaseElapsedMs: number;
  phaseProgress: number;
  easedProgress: number;
}
