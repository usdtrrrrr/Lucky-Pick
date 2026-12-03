import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const CLAW_MACHINE_MODE_ID = "claw-machine";
export const MAX_CLAW_CAPSULES = 15;
export const CLAW_SLIP_PROBABILITY = 0.3;
export const CHUTE_X_PERCENT = 10;

export const CAPSULE_COLORS: readonly string[] = [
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
];

export interface ClawCapsule {
  slotIndex: number;
  item: PoolItem;
  weight: number;
  probability: number;
  xPercent: number;
  rowOffsetPx: number;
  accentHex: string;
}

export interface ClawMachinePlan {
  result: ModePickResult;
  capsules: ClawCapsule[];
  targetCapsule: ClawCapsule;
  didSlip: boolean;
  sweepXPercent: number;
  wasSampled: boolean;
}

export function getClawItemWeight(item: PoolItem): number {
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

export function computeClawProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getClawItemWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getClawItemWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickWeightedClawItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce(
    (sum, item) => sum + getClawItemWeight(item),
    0
  );
  const normalizedRoll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getClawItemWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function sampleClawCapsules(
  items: PoolItem[],
  maxCapsules = MAX_CLAW_CAPSULES,
  requiredItemId?: string,
  rng: () => number = secureRandomUnit
): ClawCapsule[] {
  const { probabilitiesByItemId } = computeClawProbabilities(items);
  const targetCount = Math.min(items.length, maxCapsules);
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
      const next = pickWeightedClawItem(remaining, rng);
      const nextIdx = remaining.findIndex((item) => item.id === next.id);
      if (nextIdx >= 0) {
        picked.push(remaining.splice(nextIdx, 1)[0]);
      }
    }

    selected = picked.sort(
      (a, b) => (indexById.get(a.id) ?? 0) - (indexById.get(b.id) ?? 0)
    );
  }

  return selected.map((item, slotIndex) => {
    const minX = 24;
    const maxX = 90;
    const xPercent =
      selected.length === 1
        ? 57
        : minX + (slotIndex / (selected.length - 1)) * (maxX - minX);
    const rowOffsetPx = slotIndex % 2 === 0 ? 0 : -14;

    return {
      slotIndex,
      item,
      weight: getClawItemWeight(item),
      probability: probabilitiesByItemId[item.id] ?? 0,
      xPercent,
      rowOffsetPx,
      accentHex: CAPSULE_COLORS[slotIndex % CAPSULE_COLORS.length],
    };
  });
}

export function runClawMachine(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length < 2) {
    throw new Error(
      `Claw Machine requires at least 2 items in pool "${pool.name}".`
    );
  }

  const { totalWeight, probabilitiesByItemId } = computeClawProbabilities(
    pool.items
  );
  const prize = pickWeightedClawItem(pool.items, rng);

  return {
    modeId: CLAW_MACHINE_MODE_ID,
    poolId: pool.id,
    selectedItems: [prize],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}

export function createClawPlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): ClawMachinePlan {
  const result = runClawMachine(pool, undefined, rng);
  const prize = result.selectedItems[0];
  const capsules = sampleClawCapsules(
    pool.items,
    MAX_CLAW_CAPSULES,
    prize.id,
    rng
  );
  const targetCapsule =
    capsules.find((c) => c.item.id === prize.id) ?? capsules[0];
  const didSlip = rng() < CLAW_SLIP_PROBABILITY;
  const sweepXPercent = Math.min(
    92,
    Math.max(22, targetCapsule.xPercent + (targetCapsule.xPercent > 56 ? -24 : 22))
  );

  return {
    result,
    capsules,
    targetCapsule,
    didSlip,
    sweepXPercent,
    wasSampled: pool.items.length > MAX_CLAW_CAPSULES,
  };
}
