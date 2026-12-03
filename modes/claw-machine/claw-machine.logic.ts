// modes/claw-machine/claw-machine.logic.ts — Weighted draw and all-item Claw Machine planner
import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";
import {
  CAPSULE_COLORS,
  CHUTE_X_PERCENT,
  computeClawCapsulePile,
  type ClawCabinetLayout,
  type ClawCapsulePlacement,
} from "./claw-capsule-layout";

export const CLAW_MACHINE_MODE_ID = "claw-machine";
export const CLAW_SLIP_PROBABILITY = 0.3;

export { CAPSULE_COLORS, CHUTE_X_PERCENT, computeClawCapsulePile };
export type { ClawCabinetLayout, ClawCapsulePlacement };

export type ClawCapsule = ClawCapsulePlacement;

export interface ClawMachinePlan {
  result: ModePickResult;
  layout: ClawCabinetLayout;
  capsules: ClawCapsule[];
  targetCapsule: ClawCapsule;
  didSlip: boolean;
  sweepXPercent: number;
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
  cabinetWidth = 640,
  cabinetHeight = 320,
  rng: () => number = secureRandomUnit
): ClawMachinePlan {
  const result = runClawMachine(pool, undefined, rng);
  const prize = result.selectedItems[0];
  const layout = computeClawCapsulePile(pool.items, cabinetWidth, cabinetHeight);
  const targetCapsule =
    layout.capsules.find((c) => c.item.id === prize.id) ?? layout.capsules[0];
  const didSlip = rng() < CLAW_SLIP_PROBABILITY;
  const minSweep = (layout.pitLeftPx / layout.cabinetWidth) * 100;
  const maxSweep = (layout.pitRightPx / layout.cabinetWidth) * 100;
  const sweepXPercent = Math.min(
    maxSweep,
    Math.max(minSweep, targetCapsule.xPercent + (targetCapsule.xPercent > 56 ? -22 : 20))
  );

  return {
    result,
    layout,
    capsules: layout.capsules,
    targetCapsule,
    didSlip,
    sweepXPercent,
  };
}
