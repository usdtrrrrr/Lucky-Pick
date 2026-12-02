import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const WEIGHTED_DRAW_MODE_ID = "weighted-draw";

export function getItemWeight(item: PoolItem): number {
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

export function computeItemProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce((sum, item) => sum + getItemWeight(item), 0);
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getItemWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickOneWeighted(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce((sum, item) => sum + getItemWeight(item), 0);
  const rawRoll = rng();
  const normalizedRoll = Math.min(Math.max(rawRoll, 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getItemWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function runWeightedDraw(
  pool: Pool,
  options: ModeOptions = {},
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length === 0) {
    throw new Error(`Pool "${pool.name}" has no items to draw from.`);
  }

  const allowDuplicates = Boolean(options.allowDuplicates);
  const requestedCount = Math.max(1, Math.floor(options.drawCount ?? 1));
  const drawCount = allowDuplicates
    ? requestedCount
    : Math.min(requestedCount, pool.items.length);

  const { totalWeight, probabilitiesByItemId } = computeItemProbabilities(
    pool.items
  );

  const remaining = [...pool.items];
  const selectedItems: PoolItem[] = [];

  for (let step = 0; step < drawCount; step += 1) {
    const picked = pickOneWeighted(remaining, rng);
    selectedItems.push(picked);

    if (!allowDuplicates) {
      const pickedIndex = remaining.findIndex((entry) => entry.id === picked.id);
      if (pickedIndex !== -1) {
        remaining.splice(pickedIndex, 1);
      }
    }
  }

  return {
    modeId: WEIGHTED_DRAW_MODE_ID,
    poolId: pool.id,
    selectedItems,
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}
