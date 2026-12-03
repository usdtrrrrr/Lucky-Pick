import type { Pool } from "@/types";

export const SESSION_EXCLUSIONS_STORAGE_KEY =
  "lucky-pick:session-exclusions:v1";

export const EMPTY_SESSION_EXCLUSIONS: Readonly<Record<string, string[]>> = {};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: Record<string, string[]> = EMPTY_SESSION_EXCLUSIONS;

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

function parseExclusionsRaw(raw: string | null): Record<string, string[]> {
  if (!raw || raw.trim() === "") {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const sanitized: Record<string, string[]> = {};
    for (const [poolId, ids] of Object.entries(
      parsed as Record<string, unknown>
    )) {
      if (Array.isArray(ids)) {
        const validIds = Array.from(
          new Set(
            ids.filter(
              (entry): entry is string =>
                typeof entry === "string" && entry.length > 0
            )
          )
        );
        if (validIds.length > 0) {
          sanitized[poolId] = validIds;
        }
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

export function readAllSessionExclusions(): Record<string, string[]> {
  const storage = getSessionStorage();
  if (!storage) {
    return {};
  }
  try {
    return parseExclusionsRaw(storage.getItem(SESSION_EXCLUSIONS_STORAGE_KEY));
  } catch {
    return {};
  }
}

export function readSessionExclusionsSnapshot(): Readonly<
  Record<string, string[]>
> {
  const storage = getSessionStorage();
  if (!storage) {
    return EMPTY_SESSION_EXCLUSIONS;
  }
  try {
    const raw = storage.getItem(SESSION_EXCLUSIONS_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    cachedSnapshot = parseExclusionsRaw(raw);
    return cachedSnapshot;
  } catch {
    return EMPTY_SESSION_EXCLUSIONS;
  }
}

export function subscribeSessionExclusions(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function writeAllSessionExclusions(map: Record<string, string[]>): void {
  const storage = getSessionStorage();
  if (storage) {
    try {
      const raw = JSON.stringify(map);
      storage.setItem(SESSION_EXCLUSIONS_STORAGE_KEY, raw);
      cachedRaw = raw;
      cachedSnapshot = map;
    } catch {
      // Ignore sessionStorage quota or privacy errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

export function getPoolExcludedIds(poolId: string): string[] {
  return readAllSessionExclusions()[poolId] ?? [];
}

export function addPoolExclusions(
  poolId: string,
  itemIds: readonly string[]
): Record<string, string[]> {
  const all = readAllSessionExclusions();
  const nextIds = Array.from(
    new Set([
      ...(all[poolId] ?? []),
      ...itemIds.filter((id) => typeof id === "string" && id.length > 0),
    ])
  );
  const nextMap: Record<string, string[]> = { ...all };
  if (nextIds.length > 0) {
    nextMap[poolId] = nextIds;
  }
  writeAllSessionExclusions(nextMap);
  return nextMap;
}

export function clearPoolExclusions(poolId: string): Record<string, string[]> {
  const all = readAllSessionExclusions();
  if (!(poolId in all)) {
    return all;
  }
  const nextMap = { ...all };
  delete nextMap[poolId];
  writeAllSessionExclusions(nextMap);
  return nextMap;
}

export function filterPoolExclusions(
  pool: Pool,
  excludedIds: readonly string[]
): Pool {
  if (excludedIds.length === 0) {
    return pool;
  }
  const excludedSet = new Set(excludedIds);
  return {
    ...pool,
    items: pool.items.filter((item) => !excludedSet.has(item.id)),
  };
}
