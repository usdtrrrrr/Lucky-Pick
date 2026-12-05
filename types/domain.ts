export type ModeId = string;

export type PoolKind = "list" | "range";

export type DensityTier = "comfortable" | "compact" | "dense";

export interface RangePoolConfig {
  min: number;
  max: number;
  step: number;
  excludedNumbers?: number[];
  padWidth?: number;
}

export interface PoolItem {
  id: string;
  label: string;
  weight?: number;
  metadata?: Record<string, unknown>;
}

export interface Pool {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  kind?: PoolKind;
  range?: RangePoolConfig;
  items: PoolItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePoolInput {
  ownerId: string;
  name: string;
  description?: string;
  kind?: PoolKind;
  range?: RangePoolConfig;
  items: PoolItem[];
}

export interface UpdatePoolInput {
  name?: string;
  description?: string;
  kind?: PoolKind;
  range?: RangePoolConfig;
  items?: PoolItem[];
}

export interface PickRecord {
  id: string;
  poolId: string;
  modeId: ModeId;
  selectedItemIds: string[];
  selectedItemLabels?: string[];
  pickedByUserId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface CreatePickRecordInput {
  poolId: string;
  modeId: ModeId;
  selectedItemIds: string[];
  selectedItemLabels?: string[];
  pickedByUserId: string;
  metadata?: Record<string, unknown>;
}

export interface ModeOptions {
  drawCount?: number;
  allowDuplicates?: boolean;
  teamCount?: number;
}

export interface ModePickResult {
  modeId: ModeId;
  poolId: string;
  selectedItems: PoolItem[];
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  executedAt: string;
  presentationDelayMs?: number;
  metadata?: Record<string, unknown>;
}

export interface ModeDefinition {
  id: ModeId;
  name: string;
  description: string;
  enabled: boolean;
  supportsWeights: boolean;
  minItems: number;
  run: (pool: Pool, options?: ModeOptions) => ModePickResult;
}
