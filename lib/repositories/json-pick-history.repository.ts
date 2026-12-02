import seedPickHistory from "@/data/pick-history.mock.json";
import type { CreatePickRecordInput, PickRecord } from "@/types";
import { cloneData, createEntityId } from "./json-store";
import type { PickHistoryRepository } from "./repository.interface";

export class JsonPickHistoryRepository implements PickHistoryRepository {
  private records: PickRecord[];

  constructor(initialData: PickRecord[] = seedPickHistory as PickRecord[]) {
    this.records = cloneData(initialData);
  }

  async findAll(): Promise<PickRecord[]> {
    return cloneData(this.records);
  }

  async findByPoolId(poolId: string): Promise<PickRecord[]> {
    const matches = this.records.filter((record) => record.poolId === poolId);
    return cloneData(matches);
  }

  async create(input: CreatePickRecordInput): Promise<PickRecord> {
    const record: PickRecord = {
      id: createEntityId("pick"),
      poolId: input.poolId,
      modeId: input.modeId,
      selectedItemIds: [...input.selectedItemIds],
      pickedByUserId: input.pickedByUserId,
      createdAt: new Date().toISOString(),
    };

    this.records.push(record);
    return cloneData(record);
  }

  async clearByPoolId(poolId: string): Promise<number> {
    const before = this.records.length;
    this.records = this.records.filter((record) => record.poolId !== poolId);
    return before - this.records.length;
  }
}
