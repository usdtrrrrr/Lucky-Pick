import { DEFAULT_DRAMA_LEVEL, type DramaLevel } from "@/lib/pacing";
import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";
import { computeDigitLockSchedule } from "./digit-roller-pacing";

export const DIGIT_ROLLER_MODE_ID = "digit-roller";
export const DIGIT_ROLLER_FIRST_LOCK_MS = 620;
export const DIGIT_ROLLER_STEP_MS = 420;
export const DIGIT_ROLLER_FINAL_PAUSE_MS = 920;

export interface DigitSlotPlan {
  slotIndex: number;
  targetChar: string;
  isDigit: boolean;
  stripChars: string[];
  targetStripIndex: number;
  lockDelayMs: number;
  crawlStartMs: number;
}

export interface DigitRollPlan {
  result: ModePickResult;
  label: string;
  slots: DigitSlotPlan[];
  totalDurationMs: number;
}

export function isRangePoolEligible(pool: Pool): boolean {
  return (
    pool.kind === "range" &&
    pool.range !== undefined &&
    pool.items.length > 0
  );
}

export function getRemainingRangeItems(
  items: PoolItem[],
  drawnIds: ReadonlySet<string> | readonly string[]
): PoolItem[] {
  const drawnSet = drawnIds instanceof Set ? drawnIds : new Set(drawnIds);
  if (drawnSet.size === 0) {
    return items;
  }
  return items.filter((item) => !drawnSet.has(item.id));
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

export function secureRandomIndex(
  length: number,
  rng: () => number = secureRandomUnit
): number {
  if (length <= 0) {
    throw new Error("Cannot sample an index from an empty collection.");
  }
  const normalized = Math.min(Math.max(rng(), 0), 0.999999999999);
  return Math.floor(normalized * length);
}

export function runDigitRollerFromItems(
  pool: Pool,
  eligibleItems: PoolItem[],
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (!isRangePoolEligible(pool)) {
    throw new Error(
      `Digit Roller is only enabled for number range pools (pool "${pool.name}" is a standard list).`
    );
  }
  if (eligibleItems.length === 0) {
    throw new Error(
      `No remaining numbers available to draw in "${pool.name}".`
    );
  }

  const chosenIndex = secureRandomIndex(eligibleItems.length, rng);
  const winner = eligibleItems[chosenIndex];
  const probability = 1 / eligibleItems.length;
  const probabilitiesByItemId: Record<string, number> = {};
  for (const item of eligibleItems) {
    probabilitiesByItemId[item.id] = probability;
  }

  return {
    modeId: DIGIT_ROLLER_MODE_ID,
    poolId: pool.id,
    selectedItems: [winner],
    totalWeight: eligibleItems.length,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
    metadata: {
      rangePool: true,
      uniformDraw: true,
      eligibleCount: eligibleItems.length,
    },
  };
}

export function runDigitRoller(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  return runDigitRollerFromItems(pool, pool.items, rng);
}

function buildStripForChar(targetChar: string, slotIndex: number): string[] {
  if (!/^\d$/.test(targetChar)) {
    return ["+", "-", "+", targetChar];
  }

  const targetDigit = Number(targetChar);
  const cycles = 2 + (slotIndex % 2);
  const strip: string[] = [];

  for (let cycle = 0; cycle < cycles; cycle += 1) {
    for (let digit = 0; digit <= 9; digit += 1) {
      strip.push(String(digit));
    }
  }
  for (let digit = 0; digit <= targetDigit; digit += 1) {
    strip.push(String(digit));
  }

  return strip;
}

export function buildDigitSlots(
  label: string,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): DigitSlotPlan[] {
  const chars = Array.from(label);
  const schedule = computeDigitLockSchedule(
    chars.length,
    dramaLevel,
    reducedMotion
  );

  return chars.map((targetChar, slotIndex) => {
    const stripChars = buildStripForChar(targetChar, slotIndex);
    const lockDelayMs = schedule.lockDelaysMs[slotIndex] ?? 0;

    return {
      slotIndex,
      targetChar,
      isDigit: /^\d$/.test(targetChar),
      stripChars,
      targetStripIndex: stripChars.length - 1,
      lockDelayMs,
      crawlStartMs: schedule.finalCrawlStartMs,
    };
  });
}

export function createDigitRollPlan(
  pool: Pool,
  eligibleItems: PoolItem[] = pool.items,
  rng: () => number = secureRandomUnit,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): DigitRollPlan {
  const result = runDigitRollerFromItems(pool, eligibleItems, rng);
  const label = result.selectedItems[0]?.label ?? "";
  const slots = buildDigitSlots(label, dramaLevel, reducedMotion);
  const schedule = computeDigitLockSchedule(
    slots.length,
    dramaLevel,
    reducedMotion
  );
  const totalDurationMs = slots.length > 0 ? schedule.revealAtMs : 0;

  return {
    result,
    label,
    slots,
    totalDurationMs,
  };
}

export function getIdleSlotCount(pool: Pool): number {
  if (pool.items.length === 0) {
    return 2;
  }
  let maxLen = 1;
  for (const item of pool.items) {
    if (item.label.length > maxLen) {
      maxLen = item.label.length;
    }
  }
  return maxLen;
}
