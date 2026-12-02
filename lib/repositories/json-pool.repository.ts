import seedPools from "@/data/pools.mock.json";
import type { CreatePoolInput, Pool, UpdatePoolInput } from "@/types";
import {
  cloneData,
  createEntityId,
  isBrowserStorageAvailable,
  readLocalStorage,
  writeLocalStorage,
} from "./json-store";
import type { PoolRepository } from "./repository.interface";

const POOLS_STORAGE_KEY = "lucky-pick:pools:v1";

export class JsonPoolRepository implements PoolRepository {
  private records: Pool[];
  private hydratedFromStorage = false;
  private readonly storageKey: string;

  constructor(
    initialData: Pool[] = seedPools as Pool[],
    storageKey: string = POOLS_STORAGE_KEY
  ) {
    this.records = cloneData(initialData);
    this.storageKey = storageKey;
  }

  private ensureHydrated(): void {
    if (this.hydratedFromStorage || !isBrowserStorageAvailable()) {
      return;
    }

    this.hydratedFromStorage = true;
    const stored = readLocalStorage<Pool[]>(this.storageKey);

    if (Array.isArray(stored)) {
      this.records = cloneData(stored);
    } else {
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
