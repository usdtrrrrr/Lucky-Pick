// lib/effects/sound-synth.ts — Short Web Audio tick and win chord synthesis wired through shared mute and audio context store
import {
  getOrCreateAudioContext,
  readMutedPreference,
  subscribeMutedPreference,
  writeMutedPreference,
} from "./audio-context";

export {
  readMutedPreference,
  subscribeMutedPreference,
  writeMutedPreference,
};

export interface TickToneOptions {
  pitchScale?: number;
  volumeScale?: number;
}

export function playTickTone(
  muted = readMutedPreference(),
  options?: TickToneOptions
): void {
  if (muted) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    const pitchScale = Math.min(Math.max(options?.pitchScale ?? 1, 0.5), 2.2);
    const volumeScale = Math.min(Math.max(options?.volumeScale ?? 1, 0.15), 1.6);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(920 * pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(380 * pitchScale, now + 0.032);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08 * volumeScale, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Ignore Web Audio scheduling errors when audio is unavailable.
  }
}

export function playWinTone(muted = readMutedPreference()): void {
  if (muted) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((frequency, index) => {
      const start = now + index * 0.07;
      const stop = start + (index === notes.length - 1 ? 0.28 : 0.14);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = index === notes.length - 1 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(frequency, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, stop);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(stop + 0.01);
    });
  } catch {
    // Ignore Web Audio scheduling errors when audio is unavailable.
  }
}
