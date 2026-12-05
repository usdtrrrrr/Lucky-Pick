// lib/effects/index.ts — Barrel exports for confetti and Web Audio pacing synthesis
export { launchConfettiBurst } from "./confetti-canvas";
export type { ConfettiBurstOptions } from "./confetti-canvas";
export { onMuteActivated } from "./audio-context";
export {
  createLivePacingAudioController,
  getActivePacingAudioNodeCount,
  playDrumrollCue,
  playDuckQuackCue,
  playHeartbeatPulseCue,
  playRiserCue,
  playWaterSplashCue,
  stopActiveContinuousCues,
  stopAllPacingAudio,
  triggerPacingAudioCue,
} from "./pacing-audio";
export {
  createPacingCueController,
  planPacingAudioCues,
} from "./pacing-cues.logic";
export type {
  PacingAudioDriver,
  PacingCueController,
  PacingCuePlan,
  PacingTimerDriver,
  PlanPacingCuesOptions,
  ScheduledAudioCue,
  SilenceWindow,
} from "./pacing-cues.logic";
export {
  playTickTone,
  playWinTone,
  readMutedPreference,
  subscribeMutedPreference,
  writeMutedPreference,
} from "./sound-synth";
export type { TickToneOptions } from "./sound-synth";
