// lib/effects/pacing-synth-cues.ts — Heartbeat pulse and snare drumroll Web Audio cue synthesizers
import { getOrCreateAudioContext, readMutedPreference } from "./audio-context";
import {
  registerPacingAudioCleanup,
  unregisterPacingAudioCleanup,
} from "./pacing-audio-registry";

export function playHeartbeatPulseCue(
  durationMs: number,
  muted = readMutedPreference()
): void {
  if (muted || durationMs <= 80) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    const startWall = performance.now();
    const maxElapsed = Math.max(60, durationMs - 60);
    let beatTimer: ReturnType<typeof setTimeout> | null = null;
    let activeOscs: OscillatorNode[] = [];
    let cancelled = false;

    const cleanup = () => {
      if (cancelled) return;
      cancelled = true;
      unregisterPacingAudioCleanup(cleanup);
      if (beatTimer !== null) {
        clearTimeout(beatTimer);
        beatTimer = null;
      }
      for (const osc of activeOscs) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore stopped node.
        }
      }
      activeOscs = [];
    };

    registerPacingAudioCleanup(cleanup, true);

    const scheduleThud = (offsetSec: number, startHz: number, peakGain: number) => {
      const now = ctx.currentTime + offsetSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(startHz, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      activeOscs.push(osc);
      osc.onended = () => {
        activeOscs = activeOscs.filter((item) => item !== osc);
      };
      osc.start(now);
      osc.stop(now + 0.1);
    };

    const pulseBeat = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startWall;
      if (elapsed >= maxElapsed) {
        cleanup();
        return;
      }
      const progress = Math.min(1, elapsed / maxElapsed);
      scheduleThud(0, 96 + progress * 24, 0.11 + progress * 0.04);
      if (elapsed + 120 < maxElapsed) {
        scheduleThud(0.11, 74 + progress * 18, 0.07 + progress * 0.03);
      }
      const nextDelay = Math.round(460 - 300 * Math.pow(progress, 1.25));
      beatTimer = setTimeout(
        elapsed + nextDelay < maxElapsed ? pulseBeat : cleanup,
        elapsed + nextDelay < maxElapsed ? nextDelay : Math.max(20, maxElapsed - elapsed)
      );
    };

    pulseBeat();
  } catch {
    // Ignore Web Audio errors.
  }
}

export function playDrumrollCue(
  durationMs: number,
  muted = readMutedPreference()
): void {
  if (muted || durationMs <= 60) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    const bufferLen = Math.floor(ctx.sampleRate * 0.045);
    const noiseBuffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i += 1) {
      channel[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferLen * 0.35));
    }

    const startWall = performance.now();
    const maxElapsed = Math.max(40, durationMs - 35);
    let timer: ReturnType<typeof setTimeout> | null = null;
    let activeSources: AudioBufferSourceNode[] = [];
    let cancelled = false;

    const cleanup = () => {
      if (cancelled) return;
      cancelled = true;
      unregisterPacingAudioCleanup(cleanup);
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      for (const src of activeSources) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // Ignore stopped node.
        }
      }
      activeSources = [];
    };

    registerPacingAudioCleanup(cleanup, true);

    const strike = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startWall;
      if (elapsed >= maxElapsed) {
        cleanup();
        return;
      }
      const progress = Math.min(1, elapsed / maxElapsed);
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      src.buffer = noiseBuffer;
      filter.type = "bandpass";
      filter.frequency.value = 1050 + progress * 350;
      filter.Q.value = 1.6;
      gain.gain.setValueAtTime(0.025 + progress * 0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.042);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      activeSources.push(src);
      src.onended = () => {
        activeSources = activeSources.filter((item) => item !== src);
      };
      src.start(now);
      src.stop(now + 0.045);

      const nextDelay = Math.round(125 - 65 * progress);
      timer = setTimeout(
        elapsed + nextDelay < maxElapsed ? strike : cleanup,
        elapsed + nextDelay < maxElapsed ? nextDelay : Math.max(15, maxElapsed - elapsed)
      );
    };

    strike();
  } catch {
    // Ignore Web Audio errors.
  }
}

export function playDuckQuackCue(muted = readMutedPreference()): void {
  if (muted) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.16);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1250, now);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.16);
    filter.Q.value = 2.4;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.19);
  } catch {
    // Ignore Web Audio errors.
  }
}

export function playWaterSplashCue(muted = readMutedPreference()): void {
  if (muted) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    const bufferLen = Math.floor(ctx.sampleRate * 0.12);
    const noiseBuffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i += 1) {
      channel[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferLen * 0.4));
    }

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    src.buffer = noiseBuffer;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.12);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 0.13);
  } catch {
    // Ignore Web Audio errors.
  }
}
