// lib/pick/header-session.ts — Session-persisted external store for collapsible app header state

const HEADER_COLLAPSED_KEY = "lucky-pick:app-header-collapsed:v1";

const listeners = new Set<() => void>();

function getSessionStorage(): Storage | null {
  try {
    if (
      typeof window !== "undefined" &&
      typeof window.sessionStorage !== "undefined" &&
      typeof window.sessionStorage.getItem === "function" &&
      typeof window.sessionStorage.setItem === "function"
    ) {
      return window.sessionStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function readHeaderCollapsedSnapshot(): boolean {
  const storage = getSessionStorage();
  if (!storage) return false;
  try {
    return storage.getItem(HEADER_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function subscribeHeaderCollapsed(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setHeaderCollapsed(collapsed: boolean): void {
  const storage = getSessionStorage();
  if (storage) {
    try {
      storage.setItem(HEADER_COLLAPSED_KEY, collapsed ? "1" : "0");
    } catch {
      // Ignore sessionStorage errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

export function toggleHeaderCollapsed(): void {
  setHeaderCollapsed(!readHeaderCollapsedSnapshot());
}
