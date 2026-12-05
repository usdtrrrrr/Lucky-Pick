// lib/pacing/drama-session.ts — Persisted Drama pacing store backed by localStorage for useSyncExternalStore
import { DEFAULT_DRAMA_LEVEL, isDramaLevel } from "./pacing.logic";
import type { DramaLevel } from "./pacing.types";

const DRAMA_STORAGE_KEY = "lucky-pick:drama-level";
const DRAMA_CHANGE_EVENT = "lucky-pick:drama-change";

export function readDramaLevelSnapshot(): DramaLevel {
  if (typeof window === "undefined") {
    return DEFAULT_DRAMA_LEVEL;
  }
  try {
    const raw = window.localStorage.getItem(DRAMA_STORAGE_KEY);
    return isDramaLevel(raw) ? raw : DEFAULT_DRAMA_LEVEL;
  } catch {
    return DEFAULT_DRAMA_LEVEL;
  }
}

export function writeDramaLevel(level: DramaLevel): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(DRAMA_STORAGE_KEY, level);
  } catch {
    // Ignore storage write errors.
  }
  window.dispatchEvent(new Event(DRAMA_CHANGE_EVENT));
}

export function subscribeDramaLevel(onChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === DRAMA_STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener(DRAMA_CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(DRAMA_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}
