// modes/plinko/plinko.logic.ts — Pure weighted slot builder and crypto draw logic for Plinko
import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";
import {
  PLINKO_COLORS,
  PLINKO_MODE_ID,
  PLINKO_PEG_END_Y,
  PLINKO_PEG_ROWS,
  PLINKO_PEG_START_Y,
  type PlinkoDropPlan,
  type PlinkoGeometry,
  type PlinkoImpact,
  type PlinkoPeg,
  type PlinkoPhysicsFrame,
  type PlinkoSlot,
} from "./plinko.types";

export {
  PLINKO_COLORS,
  PLINKO_MODE_ID,
  PLINKO_PEG_ROWS,
  type PlinkoDropPlan,
  type PlinkoGeometry,
  type PlinkoImpact,
  type PlinkoPeg,
  type PlinkoPhysicsFrame,
  type PlinkoSlot,
};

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

export function buildPlinkoSlots(items: PoolItem[]): PlinkoSlot[] {
  const { probabilitiesByItemId } = computePlinkoProbabilities(items);
  const totalWeight = items.reduce(
    (sum, item) => sum + getPlinkoItemWeight(item),
    0
  );
  let cursorX = 0;

  return items.map((item, slotIndex) => {
    const weight = getPlinkoItemWeight(item);
    const widthFraction = totalWeight > 0 ? weight / totalWeight : 0;
    const startX = cursorX;
    const endX =
      slotIndex === items.length - 1 ? 1 : cursorX + widthFraction;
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

export function computePlinkoGeometry(
  slots: PlinkoSlot[],
  worldW = 640
): PlinkoGeometry {
  const count = Math.max(2, slots.length);
  const minSlotWidthWorld = slots.reduce(
    (minW, s) => Math.min(minW, (s.endX - s.startX) * worldW),
    worldW
  );

  const clampVal = (v: number, lo: number, hi: number) =>
    Math.min(Math.max(v, lo), hi);
  const pegRows = Math.max(14, count > 24 ? 16 : PLINKO_PEG_ROWS);
  const worldH = (worldW * 400) / 640;
  const rowStepY = ((PLINKO_PEG_END_Y - PLINKO_PEG_START_Y) * worldH) / (pegRows - 1);
  const maxSafeSumR = rowStepY / 1.68;

  const dividerHalfW = clampVal(minSlotWidthWorld * 0.045, 0.25, 1.5);
  const clearSlotWidth = Math.max(2.2, minSlotWidthWorld - dividerHalfW * 2);
  const fitRadius = clearSlotWidth * 0.36;
  const countScaledRadius = clampVal(7.6 - Math.max(0, count - 6) * 0.085, 2.8, 7.6);
  let ballRadius = clampVal(Math.min(countScaledRadius, fitRadius), 1.4, 7.6);
  let pegRadius = clampVal(ballRadius * 0.58, 2.1, 4.1);

  if (ballRadius + pegRadius > maxSafeSumR) {
    const scale = maxSafeSumR / (ballRadius + pegRadius);
    ballRadius = Math.max(1.4, ballRadius * scale);
    pegRadius = Math.max(1.8, maxSafeSumR - ballRadius);
  }

  const sumR = ballRadius + pegRadius;
  const oddMarginPx = clampVal(ballRadius * 2.15 + pegRadius + 3, 14, 36);
  const usableW = Math.max(120, worldW - oddMarginPx * 2);
  // Target spacingX ~ sumR / 0.34 so sumR > spacingX / 4 (0.25) and 2*sumR < spacingX (no wedging).
  const targetSpacingX = sumR / 0.34;
  const maxSafeCols = Math.max(10, Math.floor(usableW / (sumR * 2.35)));
  const minCorridorFreeCols = Math.max(10, Math.ceil(usableW / (sumR * 3.85)));
  const desiredCols = Math.ceil(usableW / targetSpacingX);
  const pegColsBase = clampVal(
    desiredCols,
    Math.min(minCorridorFreeCols, maxSafeCols),
    Math.min(58, maxSafeCols)
  );
  const pegSpacingX = usableW / pegColsBase;

  return {
    ballRadius,
    pegRadius,
    dividerHalfW,
    pegRows,
    pegColsBase,
    pegSpacingX,
    oddMarginNorm: oddMarginPx / worldW,
    minSlotWidthWorld,
  };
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
