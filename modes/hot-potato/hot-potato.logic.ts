// modes/hot-potato/hot-potato.logic.ts — All-item Hot Potato draw and accelerating pass planner
import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const HOT_POTATO_MODE_ID = "hot-potato";

export interface HotPotatoSeat {
  seatIndex: number;
  item: PoolItem;
  weight: number;
  probability: number;
  angleDeg: number;
}

export interface HotPotatoPassStep {
  stepIndex: number;
  seatIndex: number;
  itemId: string;
  delayMs: number;
  fuseRemaining: number;
}

export interface HotPotatoPlan {
  result: ModePickResult;
  seats: HotPotatoSeat[];
  targetSeatIndex: number;
  passes: HotPotatoPassStep[];
}

export function getHotPotatoWeight(item: PoolItem): number {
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

export function computeHotPotatoProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getHotPotatoWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getHotPotatoWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickWeightedHotPotatoItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce(
    (sum, item) => sum + getHotPotatoWeight(item),
    0
  );
  const normalizedRoll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getHotPotatoWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function buildHotPotatoSeats(items: PoolItem[]): HotPotatoSeat[] {
  const { probabilitiesByItemId } = computeHotPotatoProbabilities(items);
  const count = Math.max(1, items.length);

  return items.map((item, seatIndex) => ({
    seatIndex,
    item,
    weight: getHotPotatoWeight(item),
    probability: probabilitiesByItemId[item.id] ?? 0,
    angleDeg: -90 + (360 / count) * seatIndex,
  }));
}

export function runHotPotato(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length < 2) {
    throw new Error(`Hot Potato requires at least 2 items in pool "${pool.name}".`);
  }

  const { totalWeight, probabilitiesByItemId } = computeHotPotatoProbabilities(pool.items);
  const victim = pickWeightedHotPotatoItem(pool.items, rng);

  return {
    modeId: HOT_POTATO_MODE_ID,
    poolId: pool.id,
    selectedItems: [victim],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}

export function createHotPotatoPlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): HotPotatoPlan {
  const result = runHotPotato(pool, undefined, rng);
  const victim = result.selectedItems[0];
  const seats = buildHotPotatoSeats(pool.items);
  const targetSeatIndex = Math.max(0, seats.findIndex((seat) => seat.item.id === victim.id));
  const totalPasses = Math.max(14, Math.min(26, seats.length + 8));
  const startSeatIndex = Math.floor(Math.min(0.999999, Math.max(0, rng())) * seats.length);

  const passes: HotPotatoPassStep[] = [];
  let currentSeat = startSeatIndex;

  for (let i = 0; i < totalPasses; i++) {
    const isLast = i === totalPasses - 1;
    if (isLast) {
      currentSeat = targetSeatIndex;
    } else if (i > 0) {
      const candidates: number[] = [];
      for (let s = 0; s < seats.length; s++) {
        if (s !== currentSeat && !(i === totalPasses - 2 && s === targetSeatIndex)) {
          candidates.push(s);
        }
      }
      const fallback = (currentSeat + 1) % seats.length;
      currentSeat =
        candidates.length > 0
          ? candidates[Math.floor(Math.min(0.999999, rng()) * candidates.length)]
          : fallback;
    }

    const progress = i / Math.max(1, totalPasses - 1);
    const delayMs = Math.round(390 - 295 * Math.pow(progress, 1.35));
    const fuseRemaining = Math.max(0, 1 - progress);

    passes.push({
      stepIndex: i,
      seatIndex: currentSeat,
      itemId: seats[currentSeat].item.id,
      delayMs,
      fuseRemaining,
    });
  }

  return { result, seats, targetSeatIndex, passes };
}
