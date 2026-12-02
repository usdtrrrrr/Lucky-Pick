export function cloneData<T>(value: T): T {
  return structuredClone(value);
}

export function createEntityId(prefix: string): string {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${randomSuffix}`;
}

function getBrowserStorage(): Storage | null {
  try {
    if (
      typeof window !== "undefined" &&
      typeof window.localStorage !== "undefined" &&
      typeof window.localStorage.getItem === "function" &&
      typeof window.localStorage.setItem === "function"
    ) {
      return window.localStorage;
    }
  } catch {
    return null;
  }

  return null;
}

export function isBrowserStorageAvailable(): boolean {
  return getBrowserStorage() !== null;
}

export function readLocalStorage<T>(key: string): T | null {
  const storage = getBrowserStorage();
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(key);
    if (raw === null || raw.trim() === "") {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeLocalStorage<T>(key: string, value: T): boolean {
  const storage = getBrowserStorage();
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Ignore storage quota or privacy-mode errors in mock adapter.
    return false;
  }
}
