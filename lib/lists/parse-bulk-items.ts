import type { PoolItem } from "@/types";

export interface ParsedBulkItem {
  label: string;
  weight?: number;
}

export interface BulkParseResult {
  items: ParsedBulkItem[];
  skippedLines: number;
}

const WEIGHT_LINE_PATTERN = /^(.*?)\s*(?:,|\||\t)\s*(\d+(?:\.\d+)?)\s*$/;

export function parseWeightInput(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.round(parsed * 100) / 100;
}

export function parseBulkItems(
  rawText: string,
  defaultWeight?: number
): BulkParseResult {
  const lines = rawText.split(/\r?\n/);
  const items: ParsedBulkItem[] = [];
  let skippedLines = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      continue;
    }

    const match = WEIGHT_LINE_PATTERN.exec(trimmed);
    if (match) {
      const label = match[1].trim();
      const parsedWeight = parseWeightInput(match[2]);
      if (!label) {
        skippedLines += 1;
        continue;
      }

      items.push(
        parsedWeight !== undefined
          ? { label, weight: parsedWeight }
          : { label, weight: defaultWeight }
      );
      continue;
    }

    items.push(
      defaultWeight !== undefined
        ? { label: trimmed, weight: defaultWeight }
        : { label: trimmed }
    );
  }

  return { items, skippedLines };
}

export function getEffectiveWeight(item: PoolItem): number {
  if (typeof item.weight === "number" && Number.isFinite(item.weight) && item.weight > 0) {
    return item.weight;
  }
  return 1;
}

export function calculateTotalWeight(items: PoolItem[]): number {
  const total = items.reduce((sum, item) => sum + getEffectiveWeight(item), 0);
  return Math.round(total * 100) / 100;
}

export function formatWeight(weight: number): string {
  return Number.isInteger(weight) ? String(weight) : weight.toFixed(2).replace(/\.?0+$/, "");
}
