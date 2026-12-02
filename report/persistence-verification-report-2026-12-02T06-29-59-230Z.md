# List Persistence Verification Report — lucky-pick

- **Report File:** `report/persistence-verification-report-2026-12-02T06-29-59-230Z.md`
- **Generated At (UTC):** `2026-12-02T06:29:59.231Z`

---

## 1. Literal Output of Simulated `localStorage` Verification Script

```text
=== 1. SSR-safe check (window is undefined) ===
PASS: SSR findAll() returned 1 seed pool(s) without throwing.

=== 2. Simulate browser localStorage & empty-storage seed fallback ===
PASS: Empty storage hydrated 1 seed pool(s) and initialized key "lucky-pick:pools:v1".

=== 3. Create list, reload adapter, confirm survival ===
Created list: id=pool_mx5qwijm_3mzd9at1, name="Friday Lunch", items=2
PASS: Reloaded adapter found "Friday Lunch" (pool_mx5qwijm_3mzd9at1) with 2 items intact.

=== 4. Update list, reload adapter, confirm update survives ===
PASS: Reloaded adapter preserved updated name "Friday Lunch (Updated)" and 3 items.

=== 5. Delete list, reload adapter, confirm deletion survives ===
PASS: Reloaded adapter confirmed "pool_mx5qwijm_3mzd9at1" remained deleted.

=== 6. Corrupt JSON & invalid schema fallback to seed data ===
PASS: Malformed JSON recovered to 1 seed pool(s).
PASS: Invalid Pool schema recovered to 1 seed pool(s).

ALL PERSISTENCE CHECKS PASSED.
```

---

## 2. Literal Terminal Output of `npm run lint`

```text

> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

---

## 3. Literal Terminal Output of `npm run build`

```text

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 75ms

  Creating an optimized production build ...
✓ Compiled successfully in 1616ms
  Running TypeScript ...
  Finished TypeScript in 4.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/4) ...
  Generating static pages using 1 worker (1/4) 
  Generating static pages using 1 worker (2/4) 
  Generating static pages using 1 worker (3/4) 
✓ Generating static pages using 1 worker (4/4) in 378ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
└ ○ /lists


○  (Static)  prerendered as static content
```

---

## 4. Full Current Contents of `lib/repositories/json-store.ts`

```ts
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
```

---

## 5. Full Current Contents of `lib/repositories/json-pool.repository.ts`

```ts
import seedPools from "@/data/pools.mock.json";
import type { CreatePoolInput, Pool, PoolItem, UpdatePoolInput } from "@/types";
import {
  cloneData,
  createEntityId,
  isBrowserStorageAvailable,
  readLocalStorage,
  writeLocalStorage,
} from "./json-store";
import type { PoolRepository } from "./repository.interface";

export const POOLS_STORAGE_KEY = "lucky-pick:pools:v1";

function isValidPoolItem(value: unknown): value is PoolItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const hasValidWeight =
    candidate.weight === undefined ||
    (typeof candidate.weight === "number" &&
      Number.isFinite(candidate.weight) &&
      candidate.weight > 0);

  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.label === "string" &&
    hasValidWeight
  );
}

function isValidPool(value: unknown): value is Pool {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const hasValidDescription =
    candidate.description === undefined ||
    typeof candidate.description === "string";

  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.ownerId === "string" &&
    typeof candidate.name === "string" &&
    hasValidDescription &&
    Array.isArray(candidate.items) &&
    candidate.items.every(isValidPoolItem) &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string"
  );
}

export class JsonPoolRepository implements PoolRepository {
  private readonly seedData: Pool[];
  private records: Pool[];
  private hydratedFromStorage = false;
  private readonly storageKey: string;

  constructor(
    initialData: Pool[] = seedPools as Pool[],
    storageKey: string = POOLS_STORAGE_KEY
  ) {
    this.seedData = cloneData(initialData);
    this.records = cloneData(initialData);
    this.storageKey = storageKey;
    this.ensureHydrated();
  }

  private ensureHydrated(): void {
    if (this.hydratedFromStorage || !isBrowserStorageAvailable()) {
      return;
    }

    this.hydratedFromStorage = true;
    const stored = readLocalStorage<unknown>(this.storageKey);

    if (Array.isArray(stored) && stored.every(isValidPool)) {
      this.records = cloneData(stored);
    } else {
      this.records = cloneData(this.seedData);
      writeLocalStorage(this.storageKey, this.records);
    }
  }

  private persist(): void {
    writeLocalStorage(this.storageKey, this.records);
  }

  async findAll(): Promise<Pool[]> {
    this.ensureHydrated();
    return cloneData(this.records);
  }

  async findById(id: string): Promise<Pool | null> {
    this.ensureHydrated();
    const match = this.records.find((record) => record.id === id);
    return match ? cloneData(match) : null;
  }

  async findByOwner(ownerId: string): Promise<Pool[]> {
    this.ensureHydrated();
    const matches = this.records.filter((record) => record.ownerId === ownerId);
    return cloneData(matches);
  }

  async create(input: CreatePoolInput): Promise<Pool> {
    this.ensureHydrated();
    const now = new Date().toISOString();
    const pool: Pool = {
      id: createEntityId("pool"),
      ownerId: input.ownerId,
      name: input.name,
      description: input.description,
      items: cloneData(input.items),
      createdAt: now,
      updatedAt: now,
    };

    this.records.push(pool);
    this.persist();
    return cloneData(pool);
  }

  async update(id: string, input: UpdatePoolInput): Promise<Pool | null> {
    this.ensureHydrated();
    const index = this.records.findIndex((record) => record.id === id);
    if (index === -1) {
      return null;
    }

    const existing = this.records[index];
    const updated: Pool = {
      ...existing,
      name: input.name ?? existing.name,
      description:
        input.description !== undefined
          ? input.description
          : existing.description,
      items: input.items ? cloneData(input.items) : existing.items,
      updatedAt: new Date().toISOString(),
    };

    this.records[index] = updated;
    this.persist();
    return cloneData(updated);
  }

  async delete(id: string): Promise<boolean> {
    this.ensureHydrated();
    const initialLength = this.records.length;
    this.records = this.records.filter((record) => record.id !== id);
    const deleted = this.records.length < initialLength;

    if (deleted) {
      this.persist();
    }

    return deleted;
  }
}
```
