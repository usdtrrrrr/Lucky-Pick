import {
  materializeRangeItems,
  validateRangeConfig,
} from "@/lib/lists/range-pool";
import type { Pool, PoolItem } from "@/types";
import { cloneData } from "./json-store";

export function isValidPoolItem(value: unknown): value is PoolItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const hasValidWeight =
    candidate.weight === undefined ||
    (typeof candidate.weight === "number" &&
      Number.isFinite(candidate.weight) &&
      candidate.weight > 0);

  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.label === "string" &&
    hasValidWeight
  );
}

export function isValidPool(value: unknown): value is Pool {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const hasValidDescription =
    candidate.description === undefined ||
    typeof candidate.description === "string";

  const hasValidBase =
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.ownerId === "string" &&
    typeof candidate.name === "string" &&
    hasValidDescription &&
    Array.isArray(candidate.items) &&
    candidate.items.every(isValidPoolItem) &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string";

  if (!hasValidBase) {
    return false;
  }

  if (candidate.kind === undefined || candidate.kind === "list") {
    return true;
  }

  if (candidate.kind === "range") {
    return validateRangeConfig(candidate.range).valid;
  }

  return false;
}

export function materializePool(pool: Pool): Pool {
  const cloned = cloneData(pool);
  if (cloned.kind === "range" && cloned.range) {
    cloned.items = materializeRangeItems(cloned.range);
  }
  return cloned;
}
