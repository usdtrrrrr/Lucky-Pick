// modes/hot-potato/hot-potato.logic.ts — All-item Hot Potato draw and paced pass planner
import { DEFAULT_DRAMA_LEVEL, type DramaLevel } from "@/lib/pacing";
import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";
import { computeHotPotatoPacingSchedule } from "./hot-potato-pacing";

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
  isFinalPhase: boolean;
}

export interface HotPotatoPlan {
  result: ModePickResult;
  seats: HotPotatoSeat[];
  targetSeatIndex: number;
  passes: HotPotatoPassStep[];
  preExplosionHoldMs: number;
  explosionBeatMs: number;
  totalDurationMs: number;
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
  rng: () => number = secureRandomUnit,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): HotPotatoPlan {
  const result = runHotPotato(pool, undefined, rng);
  const victim = result.selectedItems[0];
  const seats = buildHotPotatoSeats(pool.items);
  const targetSeatIndex = Math.max(0, seats.findIndex((seat) => seat.item.id === victim.id));

  const schedule = computeHotPotatoPacingSchedule(
    dramaLevel,
    reducedMotion,
    rng
  );
  const intervals = schedule.allIntervalsMs;
  const stepCount = intervals.length + 1;
  const finalPhaseStartIdx = Math.max(0, stepCount - 3);
  const startSeatIndex = Math.floor(Math.min(0.999999, Math.max(0, rng())) * seats.length);

  const passes: HotPotatoPassStep[] = [];
  let currentSeat = startSeatIndex;

  for (let i = 0; i < stepCount; i++) {
    const isLast = i === stepCount - 1;
    if (isLast) {
      currentSeat = targetSeatIndex;
    } else if (i > 0) {
      const candidates: number[] = [];
      for (let s = 0; s < seats.length; s++) {
        if (s !== currentSeat && !(i === stepCount - 2 && s === targetSeatIndex)) {
          candidates.push(s);
        }
      }
      const fallback = (currentSeat + 1) % seats.length;
      currentSeat =
        candidates.length > 0
          ? candidates[Math.floor(Math.min(0.999999, rng()) * candidates.length)]
          : fallback;
    }

    // Keep visual fuse length hidden by flickering unpredictably rather than linearly ticking to zero
    const maskedFuse = 0.56 + Math.sin((i + 1) * 2.13) * 0.16;
    const delayMs = isLast ? schedule.preExplosionHoldMs : (intervals[i] ?? 0);

    passes.push({
      stepIndex: i,
      seatIndex: currentSeat,
      itemId: seats[currentSeat].item.id,
      delayMs,
      fuseRemaining: maskedFuse,
      isFinalPhase: i >= finalPhaseStartIdx,
    });
  }

  return {
    result,
    seats,
    targetSeatIndex,
    passes,
    preExplosionHoldMs: schedule.preExplosionHoldMs,
    explosionBeatMs: schedule.explosionBeatMs,
    totalDurationMs: schedule.totalMs,
  };
}
