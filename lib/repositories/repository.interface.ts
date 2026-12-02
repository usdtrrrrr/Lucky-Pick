import type {
  CreatePickRecordInput,
  CreatePoolInput,
  PickRecord,
  Pool,
  UpdatePoolInput,
} from "@/types";

export type RepositoryProvider = "json" | "supabase";

export interface CrudRepository<TEntity, TCreate, TUpdate> {
  findAll(): Promise<TEntity[]>;
  findById(id: string): Promise<TEntity | null>;
  create(input: TCreate): Promise<TEntity>;
  update(id: string, input: TUpdate): Promise<TEntity | null>;
  delete(id: string): Promise<boolean>;
}

export interface PoolRepository
  extends CrudRepository<Pool, CreatePoolInput, UpdatePoolInput> {
  findByOwner(ownerId: string): Promise<Pool[]>;
}

export interface PickHistoryRepository {
  findAll(): Promise<PickRecord[]>;
  findByPoolId(poolId: string): Promise<PickRecord[]>;
  create(input: CreatePickRecordInput): Promise<PickRecord>;
  clearByPoolId(poolId: string): Promise<number>;
}

export interface RepositoryRegistry {
  pools: PoolRepository;
  pickHistory: PickHistoryRepository;
}
