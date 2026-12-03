import type { ModePickResult, Pool, PoolItem } from "@/types";

export const SPIN_WHEEL_MODE_ID = "spin-wheel";

export interface WheelSlice {
  item: PoolItem;
  index: number;
  weight: number;
  probability: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  sweepAngle: number;
  fillClass: string;
}

export interface SpinPlan {
  result: ModePickResult;
  winningSlice: WheelSlice;
  landingAngle: number;
  targetRotation: number;
}

const SLICE_PALETTE = [
  "fill-emerald-600 dark:fill-emerald-500",
  "fill-slate-700 dark:fill-slate-600",
  "fill-teal-600 dark:fill-teal-500",
  "fill-amber-600 dark:fill-amber-500",
  "fill-cyan-700 dark:fill-cyan-500",
  "fill-indigo-600 dark:fill-indigo-500",
  "fill-rose-600 dark:fill-rose-500",
  "fill-zinc-600 dark:fill-zinc-500",
] as const;

export function getSpinItemWeight(item: PoolItem): number {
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

function selectSliceFillClass(index: number, totalSlices: number): string {
  const paletteIndex = index % SLICE_PALETTE.length;
  if (
    totalSlices > 1 &&
    index === totalSlices - 1 &&
    paletteIndex === 0
  ) {
    return SLICE_PALETTE[1];
  }
  return SLICE_PALETTE[paletteIndex];
}

export function buildWheelSlices(items: PoolItem[]): {
  slices: WheelSlice[];
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const rawTotal = items.reduce(
    (sum, item) => sum + getSpinItemWeight(item),
    0
  );
  const totalWeight = Math.round(rawTotal * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};
  const slices: WheelSlice[] = [];

  let cursor = 0;

  items.forEach((item, index) => {
    const weight = getSpinItemWeight(item);
    const probability = rawTotal > 0 ? weight / rawTotal : 0;
    probabilitiesByItemId[item.id] = probability;

    const isLast = index === items.length - 1;
    const sweepAngle = isLast ? 360 - cursor : probability * 360;
    const startAngle = cursor;
    const endAngle = isLast ? 360 : cursor + sweepAngle;
    const midAngle = startAngle + sweepAngle / 2;

    slices.push({
      item,
      index,
      weight,
      probability,
      startAngle,
      endAngle,
      midAngle,
      sweepAngle,
      fillClass: selectSliceFillClass(index, items.length),
    });

    cursor = endAngle;
  });

  return { slices, totalWeight, probabilitiesByItemId };
}

export function pickWeightedSlice(
  slices: WheelSlice[],
  rng: () => number = secureRandomUnit
): WheelSlice {
  if (slices.length === 0) {
    throw new Error("Cannot spin an empty wheel.");
  }

  const totalWeight = slices.reduce((sum, slice) => sum + slice.weight, 0);
  const roll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = roll * totalWeight;

  for (const slice of slices) {
    threshold -= slice.weight;
    if (threshold < 0) {
      return slice;
    }
  }

  return slices[slices.length - 1];
}

export function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

export function resolveSliceAtRotation(
  slices: WheelSlice[],
  rotationDegrees: number
): WheelSlice | null {
  if (slices.length === 0) {
    return null;
  }

  const pointerWheelAngle = normalizeDegrees(360 - normalizeDegrees(rotationDegrees));
  const match = slices.find(
    (slice) =>
      pointerWheelAngle >= slice.startAngle &&
      pointerWheelAngle < slice.endAngle
  );

  return match ?? slices[slices.length - 1];
}

export function getSliceIndexAtPointer(
  slices: WheelSlice[],
  rotationDegrees: number
): number {
  return resolveSliceAtRotation(slices, rotationDegrees)?.index ?? -1;
}

export function createSpinPlan(
  pool: Pool,
  currentRotation: number = 0,
  extraFullSpins: number = 5,
  rng: () => number = secureRandomUnit
): SpinPlan {
  if (pool.items.length === 0) {
    throw new Error(`Pool "${pool.name}" has no items to spin.`);
  }

  const { slices, totalWeight, probabilitiesByItemId } = buildWheelSlices(
    pool.items
  );
  const winningSlice = pickWeightedSlice(slices, rng);

  const jitter = 0.15 + 0.7 * Math.min(Math.max(rng(), 0), 0.999999);
  const landingAngle =
    winningSlice.startAngle + jitter * winningSlice.sweepAngle;

  const desiredMod = normalizeDegrees(360 - landingAngle);
  const currentMod = normalizeDegrees(currentRotation);
  const deltaToTarget = normalizeDegrees(desiredMod - currentMod);
  const spins = Math.max(0, Math.floor(extraFullSpins));
  const targetRotation = currentRotation + spins * 360 + deltaToTarget;

  const result: ModePickResult = {
    modeId: SPIN_WHEEL_MODE_ID,
    poolId: pool.id,
    selectedItems: [winningSlice.item],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };

  return {
    result,
    winningSlice,
    landingAngle,
    targetRotation,
  };
}

export function runSpinWheel(
  pool: Pool,
  _options?: unknown,
  rng: () => number = secureRandomUnit
): ModePickResult {
  return createSpinPlan(pool, 0, 5, rng).result;
}

export function describeSlicePath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;
  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return `M ${cx} ${cy} L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`;
}
