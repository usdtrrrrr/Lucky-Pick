// modes/duck-race/duck-race.logic.ts — Core weighted draw, all-item lane builder, and dense lane layout math
import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const DUCK_RACE_MODE_ID = "duck-race";
export const SLOW_MOTION_START_PROGRESS = 0.8;

export const RACE_CHECKPOINTS: readonly number[] = [
  0, 0.14, 0.28, 0.44, 0.6, 0.74, 0.84, 0.93, 1,
];

export const DUCK_COLORS: readonly string[] = [
  "#10b981",
  "#f59e0b",
  "#0ea5e9",
  "#e11d48",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#ec4899",
  "#84cc16",
  "#06b6d4",
  "#eab308",
];

export interface DuckLane {
  laneNumber: number;
  item: PoolItem;
  weight: number;
  probability: number;
  accentHex: string;
}

export interface RaceKeyframe {
  t: number;
  progressByItemId: Record<string, number>;
  leaderId: string;
}

export interface RaceCommentaryEvent {
  atProgress: number;
  headline: string;
  detail: string;
}

export interface DuckRacePlan {
  result: ModePickResult;
  lanes: DuckLane[];
  keyframes: RaceKeyframe[];
  commentaryEvents: RaceCommentaryEvent[];
  leadChangesCount: number;
  runnerUpItem: PoolItem;
  finishGapSeconds: number;
}

export interface RaceFrameSnapshot {
  positionsByItemId: Record<string, number>;
  rankings: DuckLane[];
  leaderId: string;
  activeCommentary: RaceCommentaryEvent;
  isSlowMotion: boolean;
}

export interface DenseDuckLaneLayout {
  laneHeight: number;
  gap: number;
  totalHeight: number;
  duckHeight: number;
  duckWidth: number;
  fitsStage: boolean;
}

export function getDuckItemWeight(item: PoolItem): number {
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

export function clampUnit(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function computeDuckRaceProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getDuckItemWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getDuckItemWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickWeightedDuckItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce(
    (sum, item) => sum + getDuckItemWeight(item),
    0
  );
  const normalizedRoll = clampUnit(rng(), 0, 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getDuckItemWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function buildDuckRaceLanes(items: PoolItem[]): DuckLane[] {
  const { probabilitiesByItemId } = computeDuckRaceProbabilities(items);
  return items.map((item, idx) => ({
    laneNumber: idx + 1,
    item,
    weight: getDuckItemWeight(item),
    probability: probabilitiesByItemId[item.id] ?? 0,
    accentHex: DUCK_COLORS[idx % DUCK_COLORS.length],
  }));
}

export function computeDenseDuckLaneLayout(
  laneCount: number,
  stageHeight: number
): DenseDuckLaneLayout {
  const safeCount = Math.max(1, Math.floor(laneCount));
  const safeHeight = Math.max(1, Math.floor(stageHeight));
  const preferredGap = safeCount > 36 ? 1 : safeCount > 20 ? 2 : 3;

  let gap = preferredGap;
  let avail = safeHeight - gap * (safeCount - 1);
  if (avail < safeCount * 4) {
    gap = safeHeight >= safeCount * 5 ? 1 : 0;
    avail = safeHeight - gap * (safeCount - 1);
  }

  const laneHeight = Math.max(1, Math.min(28, Math.floor(avail / safeCount)));
  const totalHeight = safeCount * laneHeight + (safeCount - 1) * gap;
  const duckHeight = Math.max(
    4,
    Math.min(20, Math.min(laneHeight, Math.floor(laneHeight * 0.9)))
  );
  const duckWidth = Math.max(6, Math.round(duckHeight * 1.32));

  return {
    laneHeight,
    gap,
    totalHeight,
    duckHeight,
    duckWidth,
    fitsStage: totalHeight <= safeHeight,
  };
}

export function runDuckRace(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length < 2) {
    throw new Error(
      `Duck Race requires at least 2 items in pool "${pool.name}".`
    );
  }

  const { totalWeight, probabilitiesByItemId } = computeDuckRaceProbabilities(
    pool.items
  );
  const winner = pickWeightedDuckItem(pool.items, rng);

  return {
    modeId: DUCK_RACE_MODE_ID,
    poolId: pool.id,
    selectedItems: [winner],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}
