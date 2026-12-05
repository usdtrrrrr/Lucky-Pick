// lib/pacing/index.ts — Barrel exports for shared drama pacing profiles, easings, and persistence
export type {
  DramaLevel,
  ModePacingProfile,
  PacingAudioCue,
  PacingEasingName,
  PacingPhaseSpec,
  PhaseSample,
  ResolvedPacingPhase,
  ResolvedPacingTimeline,
} from "./pacing.types";

export {
  applyPacingEasing,
  clampUnit,
  easeCrawl,
  easeHold,
  easeInCubic,
  easeInOutCubic,
  easeLinear,
  easeOutCubic,
  easeSpringPop,
} from "./pacing-easing";

export { MODE_PACING_PROFILES } from "./pacing-profiles";

export {
  DEFAULT_DRAMA_LEVEL,
  DRAMA_LABELS,
  DRAMA_LEVELS,
  DRAMA_MULTIPLIERS,
  getDramaMultiplier,
  getModePacingProfile,
  getPhaseAtElapsed,
  getPhaseDurationMs,
  getScaledDurationMs,
  isDramaLevel,
  listModePacingProfiles,
  resolveModePacingTimeline,
} from "./pacing.logic";

export {
  readDramaLevelSnapshot,
  subscribeDramaLevel,
  writeDramaLevel,
} from "./drama-session";
