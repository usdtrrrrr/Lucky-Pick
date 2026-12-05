// lib/effects/pacing-audio.ts — Riser synth and unified pacing audio cue dispatcher
import type { PacingAudioCue } from "@/lib/pacing";
import { getOrCreateAudioContext, readMutedPreference } from "./audio-context";
import {
  getActivePacingAudioNodeCount,
  registerPacingAudioCleanup,
  stopActiveContinuousCues,
  stopAllPacingAudio,
  unregisterPacingAudioCleanup,
} from "./pacing-audio-registry";
import {
  createPacingCueController,
  type PacingCueController,
} from "./pacing-cues.logic";
import {
  playDrumrollCue,
  playDuckQuackCue,
  playHeartbeatPulseCue,
  playWaterSplashCue,
} from "./pacing-synth-cues";
import { playTickTone, playWinTone } from "./sound-synth";

export {
  getActivePacingAudioNodeCount,
  playDrumrollCue,
  playDuckQuackCue,
  playHeartbeatPulseCue,
  playWaterSplashCue,
  stopActiveContinuousCues,
  stopAllPacingAudio,
};

export function playRiserCue(
  durationMs: number,
  muted = readMutedPreference()
): void {
  if (muted || durationMs <= 40) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    const durSec = Math.max(0.15, durationMs / 1000);
    const now = ctx.currentTime;
    const stopAt = now + durSec;
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscA.type = "sawtooth";
    oscB.type = "triangle";
    oscA.frequency.setValueAtTime(150, now);
    oscA.frequency.exponentialRampToValueAtTime(680, stopAt);
    oscB.frequency.setValueAtTime(225, now);
    oscB.frequency.exponentialRampToValueAtTime(1020, stopAt);

    filter.type = "lowpass";
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(380, now);
    filter.frequency.exponentialRampToValueAtTime(3200, stopAt);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.036, now + Math.min(0.35, durSec * 0.25));
    gain.gain.linearRampToValueAtTime(0.055, Math.max(now + 0.05, stopAt - 0.04));
    gain.gain.exponentialRampToValueAtTime(0.0008, stopAt);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    let stopped = false;
    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      unregisterPacingAudioCleanup(cleanup);
      try {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        oscA.stop();
        oscB.stop();
        oscA.disconnect();
        oscB.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // Ignore already-stopped nodes.
      }
    };

    registerPacingAudioCleanup(cleanup, true);
    oscA.onended = cleanup;
    oscA.start(now);
    oscB.start(now);
    oscA.stop(stopAt + 0.01);
    oscB.stop(stopAt + 0.01);
  } catch {
    // Ignore Web Audio scheduling errors when audio is unavailable.
  }
}

export function triggerPacingAudioCue(
  cue: PacingAudioCue,
  durationMs: number,
  muted = readMutedPreference()
): void {
  if (cue === "silence") {
    stopActiveContinuousCues();
    return;
  }
  if (muted) return;
  if (cue === "riser") playRiserCue(durationMs, muted);
  else if (cue === "pulse") playHeartbeatPulseCue(durationMs, muted);
  else if (cue === "drumroll") playDrumrollCue(durationMs, muted);
  else if (cue === "tick") playTickTone(muted);
  else if (cue === "win") {
    stopActiveContinuousCues();
    playWinTone(muted);
  }
}

export function createLivePacingAudioController(
  isMutedFn: () => boolean = readMutedPreference
): PacingCueController {
  return createPacingCueController({
    triggerCue: (cue, durationMs) =>
      triggerPacingAudioCue(cue, durationMs, isMutedFn()),
    stopContinuous: () => stopActiveContinuousCues(),
    stopAll: () => stopAllPacingAudio(),
  });
}
