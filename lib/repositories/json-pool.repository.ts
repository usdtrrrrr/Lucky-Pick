import seedPools from "@/data/pools.mock.json";
import {
  materializeRangeItems,
  validateRangeConfig,
} from "@/lib/lists/range-pool";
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

  const hasValidBase =
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.ownerId === "string" &&
    typeof candidate.name === "string" &&
    hasValidDescription &&
    Array.isArray(candidate.items) &&
    candidate.items.every(isValidPoolItem) &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string";

  if (!hasValidBase) {
    return false;
  }

  if (candidate.kind === undefined || candidate.kind === "list") {
    return true;
  }

  if (candidate.kind === "range") {
    return validateRangeConfig(candidate.range).valid;
  }

  return false;
}

function materializePool(pool: Pool): Pool {
  const cloned = cloneData(pool);
  if (cloned.kind === "range" && cloned.range) {
    cloned.items = materializeRangeItems(cloned.range);
  }
  return cloned;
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
      const existing = cloneData(stored);
      const existingIds = new Set(existing.map((record) => record.id));
      const missingSeeds = this.seedData.filter(
        (seed) => !existingIds.has(seed.id)
      );

      if (missingSeeds.length > 0) {
        this.records = [...existing, ...cloneData(missingSeeds)];
        writeLocalStorage(this.storageKey, this.records);
      } else {
        this.records = existing;
      }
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
    return this.records.map(materializePool);
  }

  async findById(id: string): Promise<Pool | null> {
    this.ensureHydrated();
    const match = this.records.find((record) => record.id === id);
    return match ? materializePool(match) : null;
  }

  async findByOwner(ownerId: string): Promise<Pool[]> {
    this.ensureHydrated();
    return this.records
      .filter((record) => record.ownerId === ownerId)
      .map(materializePool);
  }

  async create(input: CreatePoolInput): Promise<Pool> {
    this.ensureHydrated();
    const now = new Date().toISOString();

    if (input.kind === "range") {
      const validation = validateRangeConfig(input.range);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const pool: Pool = {
        id: createEntityId("pool"),
        ownerId: input.ownerId,
        name: input.name,
        description: input.description,
        kind: "range",
        range: cloneData(validation.config),
        items: [],
        createdAt: now,
        updatedAt: now,
      };

      this.records.push(pool);
      this.persist();
      return materializePool(pool);
    }

    const pool: Pool = {
      id: createEntityId("pool"),
      ownerId: input.ownerId,
      name: input.name,
      description: input.description,
      kind: "list",
      items: cloneData(input.items),
      createdAt: now,
      updatedAt: now,
    };

    this.records.push(pool);
    this.persist();
    return materializePool(pool);
  }

  async update(id: string, input: UpdatePoolInput): Promise<Pool | null> {
    this.ensureHydrated();
    const index = this.records.findIndex((record) => record.id === id);
    if (index === -1) {
      return null;
    }

    const existing = this.records[index];
    const targetKind = input.kind ?? existing.kind ?? "list";

    if (targetKind === "range") {
      if (input.items !== undefined) {
        throw new Error(
          "Individual items cannot be edited on a number range pool."
        );
      }

      const nextRangeInput = input.range ?? existing.range;
      const validation = validateRangeConfig(nextRangeInput);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const updated: Pool = {
        ...existing,
        name: input.name ?? existing.name,
        description:
          input.description !== undefined
            ? input.description
            : existing.description,
        kind: "range",
        range: cloneData(validation.config),
        items: [],
        updatedAt: new Date().toISOString(),
      };

      this.records[index] = updated;
      this.persist();
      return materializePool(updated);
    }

    const updated: Pool = {
      ...existing,
      name: input.name ?? existing.name,
      description:
        input.description !== undefined
          ? input.description
          : existing.description,
      kind: "list",
      items: input.items ? cloneData(input.items) : existing.items,
      updatedAt: new Date().toISOString(),
    };

    this.records[index] = updated;
    this.persist();
    return materializePool(updated);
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
