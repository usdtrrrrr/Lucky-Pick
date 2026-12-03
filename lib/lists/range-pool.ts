import type { Pool, PoolItem, RangePoolConfig } from "@/types";

export const MAX_RANGE_VALUES = 10_000;
export const MAX_PAD_WIDTH = 12;

export interface RangeValidationSuccess {
  valid: true;
  config: RangePoolConfig;
  totalCount: number;
}

export interface RangeValidationFailure {
  valid: false;
  error: string;
}

export type RangeValidationResult =
  | RangeValidationSuccess
  | RangeValidationFailure;

export interface RangePreviewSummary {
  valid: boolean;
  error: string | null;
  count: number;
  sampleLabels: string[];
  lastLabel: string | null;
}

export function isRangePool(pool: Pool): boolean {
  return pool.kind === "range" && pool.range !== undefined;
}

export function formatRangeNumber(value: number, padWidth?: number): string {
  if (!padWidth || padWidth <= 0) {
    return String(value);
  }
  if (value < 0) {
    return `-${String(Math.abs(value)).padStart(padWidth, "0")}`;
  }
  return String(value).padStart(padWidth, "0");
}

export function validateRangeConfig(input: unknown): RangeValidationResult {
  if (typeof input !== "object" || input === null) {
    return { valid: false, error: "Range configuration is required." };
  }

  const candidate = input as Record<string, unknown>;
  const { min, max, step = 1, excludedNumbers, padWidth } = candidate;

  if (typeof min !== "number" || !Number.isInteger(min)) {
    return { valid: false, error: "Minimum must be an integer." };
  }
  if (typeof max !== "number" || !Number.isInteger(max)) {
    return { valid: false, error: "Maximum must be an integer." };
  }
  if (typeof step !== "number" || !Number.isInteger(step) || step < 1) {
    return { valid: false, error: "Step must be an integer of at least 1." };
  }
  if (max <= min) {
    return { valid: false, error: "Maximum must be greater than minimum." };
  }

  let normalizedPadWidth: number | undefined;
  if (padWidth !== undefined) {
    if (
      typeof padWidth !== "number" ||
      !Number.isInteger(padWidth) ||
      padWidth < 0 ||
      padWidth > MAX_PAD_WIDTH
    ) {
      return {
        valid: false,
        error: `Zero-padding width must be an integer between 0 and ${MAX_PAD_WIDTH}.`,
      };
    }
    if (padWidth > 0) {
      normalizedPadWidth = padWidth;
    }
  }

  const normalizedExcludedSet = new Set<number>();
  if (excludedNumbers !== undefined) {
    if (!Array.isArray(excludedNumbers)) {
      return {
        valid: false,
        error: "Excluded numbers must be an array of integers.",
      };
    }
    for (const entry of excludedNumbers) {
      if (typeof entry !== "number" || !Number.isInteger(entry)) {
        return {
          valid: false,
          error: "Every excluded number must be an integer.",
        };
      }
      normalizedExcludedSet.add(entry);
    }
  }

  const rawCount = Math.floor((max - min) / step) + 1;
  let excludedInRange = 0;
  for (const excluded of normalizedExcludedSet) {
    if (excluded >= min && excluded <= max && (excluded - min) % step === 0) {
      excludedInRange += 1;
    }
  }

  const totalCount = rawCount - excludedInRange;
  if (totalCount <= 0) {
    return {
      valid: false,
      error: "Range produces no values after applying exclusions.",
    };
  }
  if (totalCount > MAX_RANGE_VALUES) {
    return {
      valid: false,
      error: `Range can generate at most ${MAX_RANGE_VALUES.toLocaleString()} values (currently ${totalCount.toLocaleString()}).`,
    };
  }

  const sortedExcluded = Array.from(normalizedExcludedSet).sort((a, b) => a - b);
  const config: RangePoolConfig = {
    min,
    max,
    step,
    ...(sortedExcluded.length > 0 ? { excludedNumbers: sortedExcluded } : {}),
    ...(normalizedPadWidth !== undefined ? { padWidth: normalizedPadWidth } : {}),
  };

  return { valid: true, config, totalCount };
}

export function generateRangeValues(config: RangePoolConfig): number[] {
  const validation = validateRangeConfig(config);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const { min, max, step, excludedNumbers } = validation.config;
  const excludedSet = new Set(excludedNumbers ?? []);
  const values: number[] = [];

  for (let current = min; current <= max; current += step) {
    if (!excludedSet.has(current)) {
      values.push(current);
    }
  }

  return values;
}

export function materializeRangeItems(config: RangePoolConfig): PoolItem[] {
  const validation = validateRangeConfig(config);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const { padWidth } = validation.config;
  const values = generateRangeValues(validation.config);

  return values.map((value) => ({
    id: `range_${value}`,
    label: formatRangeNumber(value, padWidth),
    weight: 1,
  }));
}

export function parseExcludedNumbersInput(raw: string): {
  numbers: number[];
  invalidTokens: string[];
} {
  const tokens = raw
    .split(/[\s,;]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);

  const numbers: number[] = [];
  const seen = new Set<number>();
  const invalidTokens: string[] = [];

  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      invalidTokens.push(token);
      continue;
    }
    const parsed = Number(token);
    if (!Number.isSafeInteger(parsed)) {
      invalidTokens.push(token);
      continue;
    }
    if (!seen.has(parsed)) {
      seen.add(parsed);
      numbers.push(parsed);
    }
  }

  return {
    numbers: numbers.sort((a, b) => a - b),
    invalidTokens,
  };
}

export function previewRangePool(
  config: RangePoolConfig,
  sampleLimit = 6
): RangePreviewSummary {
  const validation = validateRangeConfig(config);
  if (!validation.valid) {
    return {
      valid: false,
      error: validation.error,
      count: 0,
      sampleLabels: [],
      lastLabel: null,
    };
  }

  const values = generateRangeValues(validation.config);
  const { padWidth } = validation.config;
  const sampleLabels = values
    .slice(0, sampleLimit)
    .map((value) => formatRangeNumber(value, padWidth));
  const lastLabel =
    values.length > sampleLimit
      ? formatRangeNumber(values[values.length - 1], padWidth)
      : null;

  return {
    valid: true,
    error: null,
    count: values.length,
    sampleLabels,
    lastLabel,
  };
}
