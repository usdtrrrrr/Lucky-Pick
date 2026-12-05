// modes/slot-machine/slot-probability.logic.ts — Pure casino slot machine probability math and RNG utilities
import type { VietnameseNameParts } from "@/lib/pick/vietnamese-name-splitter";
import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";
import {
  SLOT_MACHINE_MODE_ID,
  type SlotPacingSchedule,
} from "./slot-machine-pacing";

export { SLOT_MACHINE_MODE_ID };
export type { SlotPacingSchedule };
export const SLOT_REEL_COUNT = 3;
export const SLOT_ROW_HEIGHT_PX = 64;
export const SLOT_REEL_DURATIONS_SEC: readonly [number, number, number] = [
  1.6, 3.4, 8.0,
];

export interface ReelPlan {
  reelIndex: number;
  reelTitle: string;
  strip: Array<{ id: string; label: string }>;
  startIndex: number;
  targetIndex: number;
  landingItem: { id: string; label: string };
  startDelaySeconds: number;
  durationSeconds: number;
  rowHeightPx: number;
  startY: number;
  targetY: number;
}

export interface SlotSpinPlan {
  result: ModePickResult;
  reels: ReelPlan[];
  schedule: SlotPacingSchedule;
  isTease?: boolean;
  winnerParts?: VietnameseNameParts;
  isSplitMode?: boolean;
}

export function getSlotItemWeight(item: PoolItem): number {
  if (
    typeof item.weight === "number" &&
    Number.isFinite(item.weight) &&
    item.weight > 0
  ) {
    return item.weight;
  }
  return 1;
}

export function secureRandomUnit(): number {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const buffer = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buffer);
    return buffer[0] / 4294967296;
  }
  return Math.random();
}

export function secureRandomInt(
  maxExclusive: number,
  rng?: () => number
): number {
  if (maxExclusive <= 1) return 0;
  if (
    !rng &&
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const maxUint32 = 4294967296;
    const limit = maxUint32 - (maxUint32 % maxExclusive);
    const buffer = new Uint32Array(1);
    let value = 0;
    do {
      globalThis.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % maxExclusive;
  }
  const unit = Math.min(Math.max((rng ?? secureRandomUnit)(), 0), 0.999999999999);
  return Math.floor(unit * maxExclusive);
}

export function computeSlotMachineProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getSlotItemWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getSlotItemWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickWeightedSlotItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }
  const totalWeight = items.reduce(
    (sum, item) => sum + getSlotItemWeight(item),
    0
  );
  const normalizedRoll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getSlotItemWeight(item);
    if (threshold < 0) return item;
  }
  return items[items.length - 1];
}

export function runSlotMachine(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length < 2) {
    throw new Error(`Slot Machine requires at least 2 items in pool "${pool.name}".`);
  }
  const { totalWeight, probabilitiesByItemId } = computeSlotMachineProbabilities(pool.items);
  const winner = pickWeightedSlotItem(pool.items, rng);

  return {
    modeId: SLOT_MACHINE_MODE_ID,
    poolId: pool.id,
    selectedItems: [winner],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}
