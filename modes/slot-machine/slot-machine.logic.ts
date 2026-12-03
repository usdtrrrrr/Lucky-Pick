import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const SLOT_MACHINE_MODE_ID = "slot-machine";
export const SLOT_REEL_COUNT = 3;
export const SLOT_ROW_HEIGHT_PX = 64;
export const SLOT_REEL_DURATIONS_SEC: readonly [number, number, number] = [
  1.15, 1.75, 2.35,
];

export interface ReelPlan {
  reelIndex: number;
  strip: PoolItem[];
  startIndex: number;
  targetIndex: number;
  landingItem: PoolItem;
  durationSeconds: number;
  rowHeightPx: number;
  startY: number;
  targetY: number;
}

export interface SlotSpinPlan {
  result: ModePickResult;
  reels: ReelPlan[];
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
  if (maxExclusive <= 1) {
    return 0;
  }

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
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

function getLeadWindow(items: PoolItem[], reelIndex: number, prev?: ReelPlan): PoolItem[] {
  if (prev) {
    return prev.strip.slice(Math.max(0, prev.targetIndex - 1), prev.targetIndex + 2);
  }
  return [
    items[reelIndex % items.length],
    items[(reelIndex + 1) % items.length],
    items[(reelIndex + 2) % items.length],
  ];
}

export function buildInitialReels(items: PoolItem[]): ReelPlan[] {
  if (items.length < 2) {
    return [];
  }
  return Array.from({ length: SLOT_REEL_COUNT }, (_, reelIndex) => {
    const strip = getLeadWindow(items, reelIndex);
    return {
      reelIndex,
      strip,
      startIndex: 1,
      targetIndex: 1,
      landingItem: strip[1],
      durationSeconds: 0,
      rowHeightPx: SLOT_ROW_HEIGHT_PX,
      startY: 0,
      targetY: 0,
    };
  });
}

function buildFillerSequence(items: PoolItem[], count: number, rng?: () => number): PoolItem[] {
  return Array.from({ length: count }, () => items[secureRandomInt(items.length, rng)]);
}

export function resolveAlignedItemAtY(reel: ReelPlan, yOffset: number): PoolItem | null {
  const centerIndex = Math.round(1 - yOffset / reel.rowHeightPx);
  return reel.strip[centerIndex] ?? null;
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

export function createSlotSpinPlan(
  pool: Pool,
  previousReels: ReelPlan[] = [],
  reducedMotion = false,
  rng?: () => number
): SlotSpinPlan {
  const result = runSlotMachine(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const fillerCounts = [10, 16, 22];

  const reels = Array.from({ length: SLOT_REEL_COUNT }, (_, reelIndex) => {
    const leadWindow = getLeadWindow(pool.items, reelIndex, previousReels[reelIndex]);
    const filler = buildFillerSequence(
      pool.items,
      reducedMotion ? 2 : fillerCounts[reelIndex],
      rng
    );
    const afterIndex =
      (pool.items.findIndex((item) => item.id === winner.id) + 1) % pool.items.length;
    const strip = [...leadWindow, ...filler, winner, pool.items[afterIndex]];
    const startIndex = 1;
    const targetIndex = strip.length - 2;

    return {
      reelIndex,
      strip,
      startIndex,
      targetIndex,
      landingItem: winner,
      durationSeconds: reducedMotion ? 0.01 : SLOT_REEL_DURATIONS_SEC[reelIndex],
      rowHeightPx: SLOT_ROW_HEIGHT_PX,
      startY: -(startIndex - 1) * SLOT_ROW_HEIGHT_PX,
      targetY: -(targetIndex - 1) * SLOT_ROW_HEIGHT_PX,
    };
  });

  return { result, reels };
}
