// lib/effects/audio-context.ts — Shared lazy Web Audio context and persisted mute preference store
const MUTE_STORAGE_KEY = "lucky-pick:sound-muted";
const MUTE_CHANGE_EVENT = "lucky-pick:mute-change";

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

let sharedAudioContext: AudioContext | null = null;
const onMuteListeners = new Set<() => void>();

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

export function getOrCreateAudioContext(): AudioContext | null {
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

export function onMuteActivated(listener: () => void): () => void {
  onMuteListeners.add(listener);
  return () => {
    onMuteListeners.delete(listener);
  };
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
  if (muted) {
    onMuteListeners.forEach((listener) => listener());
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
      if (event.newValue === "true") {
        onMuteListeners.forEach((listener) => listener());
      }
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
