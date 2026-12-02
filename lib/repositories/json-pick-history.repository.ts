import seedPickHistory from "@/data/pick-history.mock.json";
import type { CreatePickRecordInput, PickRecord } from "@/types";
import {
  cloneData,
  createEntityId,
  isBrowserStorageAvailable,
  readLocalStorage,
  writeLocalStorage,
} from "./json-store";
import type { PickHistoryRepository } from "./repository.interface";

export const PICK_HISTORY_STORAGE_KEY = "lucky-pick:pick-history:v1";

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === "string")
  );
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidPickRecord(value: unknown): value is PickRecord {
  if (!isPlainRecord(value)) {
    return false;
  }

  const hasValidLabels =
    value.selectedItemLabels === undefined ||
    isStringArray(value.selectedItemLabels);
  const hasValidMetadata =
    value.metadata === undefined || isPlainRecord(value.metadata);

  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.poolId === "string" &&
    value.poolId.length > 0 &&
    typeof value.modeId === "string" &&
    value.modeId.length > 0 &&
    isStringArray(value.selectedItemIds) &&
    hasValidLabels &&
    typeof value.pickedByUserId === "string" &&
    hasValidMetadata &&
    typeof value.createdAt === "string"
  );
}

export class JsonPickHistoryRepository implements PickHistoryRepository {
  private readonly seedData: PickRecord[];
  private records: PickRecord[];
  private hydratedFromStorage = false;
  private readonly storageKey: string;

  constructor(
    initialData: PickRecord[] = seedPickHistory as PickRecord[],
    storageKey: string = PICK_HISTORY_STORAGE_KEY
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

    if (Array.isArray(stored) && stored.every(isValidPickRecord)) {
      this.records = cloneData(stored);
    } else {
      this.records = cloneData(this.seedData);
      writeLocalStorage(this.storageKey, this.records);
    }
  }

  private persist(): void {
    writeLocalStorage(this.storageKey, this.records);
  }

  async findAll(): Promise<PickRecord[]> {
    this.ensureHydrated();
    return cloneData(this.records);
  }

  async findByPoolId(poolId: string): Promise<PickRecord[]> {
    this.ensureHydrated();
    const matches = this.records.filter((record) => record.poolId === poolId);
    return cloneData(matches);
  }

  async create(input: CreatePickRecordInput): Promise<PickRecord> {
    this.ensureHydrated();
    const record: PickRecord = {
      id: createEntityId("pick"),
      poolId: input.poolId,
      modeId: input.modeId,
      selectedItemIds: [...input.selectedItemIds],
      ...(input.selectedItemLabels
        ? { selectedItemLabels: [...input.selectedItemLabels] }
        : {}),
      pickedByUserId: input.pickedByUserId,
      ...(input.metadata ? { metadata: cloneData(input.metadata) } : {}),
      createdAt: new Date().toISOString(),
    };

    this.records.push(record);
    this.persist();
    return cloneData(record);
  }

  async clearByPoolId(poolId: string): Promise<number> {
    this.ensureHydrated();
    const before = this.records.length;
    this.records = this.records.filter((record) => record.poolId !== poolId);
    const removed = before - this.records.length;

    if (removed > 0) {
      this.persist();
    }

    return removed;
  }
}
