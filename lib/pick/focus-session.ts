// lib/pick/focus-session.ts — Session-persisted Focus mode store for /pick
const FOCUS_STORAGE_KEY = "lucky-pick:focus-mode:v1";
const FOCUS_CHANGE_EVENT = "lucky-pick:focus-change";

export function readFocusModeSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(FOCUS_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function subscribeFocusMode(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === FOCUS_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener(FOCUS_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(FOCUS_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function setFocusMode(active: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(FOCUS_STORAGE_KEY, active ? "true" : "false");
  } catch {
    // Ignore storage write errors
  }
  window.dispatchEvent(new Event(FOCUS_CHANGE_EVENT));
}

export function toggleFocusMode(): void {
  setFocusMode(!readFocusModeSnapshot());
}
