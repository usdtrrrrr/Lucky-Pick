import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const PLINKO_MODE_ID = "plinko";
export const MAX_PLINKO_SLOTS = 12;
export const PLINKO_PEG_ROWS = 8;

export const PLINKO_COLORS: readonly string[] = [
  "#10b981",
  "#0ea5e9",
  "#f59e0b",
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

export interface PlinkoSlot {
  slotIndex: number;
  item: PoolItem;
  weight: number;
  poolProbability: number;
  widthFraction: number;
  startX: number;
  endX: number;
  centerX: number;
  accentHex: string;
}

export interface PlinkoPeg {
  key: string;
  row: number;
  x: number;
  y: number;
}

export interface PlinkoImpact {
  pegKey: string | null;
  kind: "peg" | "wall" | "divider" | "floor";
  speed: number;
  normalX: number;
  normalY: number;
}

export interface PlinkoPhysicsFrame {
  tMs: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  impacts: PlinkoImpact[];
}

export interface PlinkoDropPlan {
  result: ModePickResult;
  slots: PlinkoSlot[];
  winningSlotIndex: number;
  pegs: PlinkoPeg[];
  frames: PlinkoPhysicsFrame[];
  frameStepMs: number;
  candidatesTried: number;
  usedSteeringFallback: boolean;
  wasSampled: boolean;
}

export function getPlinkoItemWeight(item: PoolItem): number {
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

export function createDeterministicRng(seedText: string): () => number {
  let state = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    state ^= seedText.charCodeAt(i);
    state = Math.imul(state, 16777619);
  }
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computePlinkoProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getPlinkoItemWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getPlinkoItemWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickWeightedPlinkoItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce(
    (sum, item) => sum + getPlinkoItemWeight(item),
    0
  );
  const normalizedRoll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getPlinkoItemWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function samplePlinkoSlots(
  items: PoolItem[],
  maxSlots = MAX_PLINKO_SLOTS,
  requiredItemId?: string,
  rng: () => number = secureRandomUnit
): PlinkoSlot[] {
  const { probabilitiesByItemId } = computePlinkoProbabilities(items);
  const targetCount = Math.min(items.length, maxSlots);
  const indexById = new Map<string, number>();
  items.forEach((item, index) => indexById.set(item.id, index));

  let selected: PoolItem[];
  if (items.length <= targetCount) {
    selected = [...items];
  } else {
    const remaining = [...items];
    const picked: PoolItem[] = [];

    if (requiredItemId) {
      const reqIdx = remaining.findIndex((item) => item.id === requiredItemId);
      if (reqIdx >= 0) {
        picked.push(remaining.splice(reqIdx, 1)[0]);
      }
    }

    while (picked.length < targetCount && remaining.length > 0) {
      const next = pickWeightedPlinkoItem(remaining, rng);
      const nextIdx = remaining.findIndex((item) => item.id === next.id);
      if (nextIdx >= 0) {
        picked.push(remaining.splice(nextIdx, 1)[0]);
      }
    }

    selected = picked.sort(
      (a, b) => (indexById.get(a.id) ?? 0) - (indexById.get(b.id) ?? 0)
    );
  }

  const activeWeightSum = selected.reduce(
    (sum, item) => sum + getPlinkoItemWeight(item),
    0
  );
  let cursorX = 0;

  return selected.map((item, slotIndex) => {
    const weight = getPlinkoItemWeight(item);
    const widthFraction = activeWeightSum > 0 ? weight / activeWeightSum : 0;
    const startX = cursorX;
    const endX =
      slotIndex === selected.length - 1 ? 1 : cursorX + widthFraction;
    cursorX = endX;

    return {
      slotIndex,
      item,
      weight,
      poolProbability: probabilitiesByItemId[item.id] ?? 0,
      widthFraction,
      startX,
      endX,
      centerX: (startX + endX) / 2,
      accentHex: PLINKO_COLORS[slotIndex % PLINKO_COLORS.length],
    };
  });
}

export function runPlinko(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length < 2) {
    throw new Error(`Plinko requires at least 2 items in pool "${pool.name}".`);
  }

  const { totalWeight, probabilitiesByItemId } = computePlinkoProbabilities(
    pool.items
  );
  const winner = pickWeightedPlinkoItem(pool.items, rng);

  return {
    modeId: PLINKO_MODE_ID,
    poolId: pool.id,
    selectedItems: [winner],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}
