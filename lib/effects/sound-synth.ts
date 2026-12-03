const MUTE_STORAGE_KEY = "lucky-pick:sound-muted";
const MUTE_CHANGE_EVENT = "lucky-pick:mute-change";

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

let sharedAudioContext: AudioContext | null = null;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (typeof window.AudioContext === "function") {
    return window.AudioContext;
  }
  const webkitCtor = (window as WindowWithWebkitAudio).webkitAudioContext;
  return typeof webkitCtor === "function" ? webkitCtor : null;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (sharedAudioContext && sharedAudioContext.state !== "closed") {
    if (sharedAudioContext.state === "suspended") {
      void sharedAudioContext.resume().catch(() => {});
    }
    return sharedAudioContext;
  }

  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) {
    return null;
  }

  try {
    sharedAudioContext = new AudioCtx();
    if (sharedAudioContext.state === "suspended") {
      void sharedAudioContext.resume().catch(() => {});
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

export function readMutedPreference(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeMutedPreference(muted: boolean): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "true" : "false");
  } catch {
    // Ignore storage write errors.
  }
  window.dispatchEvent(new Event(MUTE_CHANGE_EVENT));
}

export function subscribeMutedPreference(onChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === MUTE_STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener(MUTE_CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(MUTE_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export interface TickToneOptions {
  pitchScale?: number;
  volumeScale?: number;
}

export function playTickTone(
  muted = readMutedPreference(),
  options?: TickToneOptions
): void {
  if (muted) {
    return;
  }
  const ctx = getOrCreateAudioContext();
  if (!ctx) {
    return;
  }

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
  if (muted) {
    return;
  }
  const ctx = getOrCreateAudioContext();
  if (!ctx) {
    return;
  }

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
