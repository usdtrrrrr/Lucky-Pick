import type { Pool, RangePoolConfig } from "@/types";
import {
  formatRangeNumber,
  generateRangeValues,
  validateRangeConfig,
} from "./range-pool";

export interface RangePreviewSummary {
  valid: boolean;
  error: string | null;
  count: number;
  sampleLabels: string[];
  lastLabel: string | null;
}

export interface RangeFormDraftInput {
  minInput: string;
  maxInput: string;
  stepInput: string;
  padInput: string;
  excludedInput: string;
}

export interface RangeFormDraftEvaluation {
  config: RangePoolConfig | null;
  error: string | null;
  count: number;
  sampleLabels: string[];
  lastLabel: string | null;
}

export function parseStrictRangeInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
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

export function evaluateRangeFormDraft(
  { minInput, maxInput, stepInput, padInput, excludedInput }: RangeFormDraftInput,
  sampleLimit: number
): RangeFormDraftEvaluation {
  const min = parseStrictRangeInt(minInput);
  const max = parseStrictRangeInt(maxInput);
  const step = parseStrictRangeInt(stepInput);
  const padWidth = padInput.trim() === "" ? 0 : parseStrictRangeInt(padInput);
  const { numbers: excludedNumbers, invalidTokens } =
    parseExcludedNumbersInput(excludedInput);

  if (min === null || max === null || step === null || padWidth === null) {
    return {
      config: null,
      error: "Min, max, step, and pad width must be valid integers.",
      count: 0,
      sampleLabels: [],
      lastLabel: null,
    };
  }

  if (invalidTokens.length > 0) {
    return {
      config: null,
      error: `Invalid excluded integer: ${invalidTokens[0]}`,
      count: 0,
      sampleLabels: [],
      lastLabel: null,
    };
  }

  const config: RangePoolConfig = {
    min,
    max,
    step,
    ...(excludedNumbers.length > 0 ? { excludedNumbers } : {}),
    ...(padWidth > 0 ? { padWidth } : {}),
  };
  const preview = previewRangePool(config, sampleLimit);
  return {
    config: preview.valid ? config : null,
    error: preview.error,
    count: preview.count,
    sampleLabels: preview.sampleLabels,
    lastLabel: preview.lastLabel,
  };
}

export function hasRangeConfigChanges(
  prev: Pool["range"] | undefined,
  next: RangePoolConfig | null
): boolean {
  if (!next || !prev) return false;
  return (
    prev.min !== next.min ||
    prev.max !== next.max ||
    prev.step !== next.step ||
    (prev.padWidth ?? 0) !== (next.padWidth ?? 0) ||
    JSON.stringify(prev.excludedNumbers ?? []) !==
      JSON.stringify(next.excludedNumbers ?? [])
  );
}
