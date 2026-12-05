// lib/pick/reveal-rest-preference.ts — Persisted user toggle preference for rippling unpicked tiles after reveal
const REVEAL_REST_STORAGE_KEY = "lucky-pick:reveal-rest";

export function readRevealRestPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(REVEAL_REST_STORAGE_KEY);
    if (raw === "false") return false;
    return true;
  } catch {
    return true;
  }
}

export function writeRevealRestPreference(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      REVEAL_REST_STORAGE_KEY,
      enabled ? "true" : "false"
    );
  } catch {
    // Ignore storage quota / privacy errors.
  }
}
