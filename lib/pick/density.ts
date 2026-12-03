// lib/pick/density.ts — Pure density tier helpers for pick modes and odds lists
import type { DensityTier } from "@/types";

export const DENSITY_COMFORTABLE_MAX = 12;
export const DENSITY_COMPACT_MAX = 30;

export function getDensityTier(itemCount: number): DensityTier {
  if (!Number.isFinite(itemCount) || itemCount <= DENSITY_COMFORTABLE_MAX) {
    return "comfortable";
  }
  if (itemCount <= DENSITY_COMPACT_MAX) {
    return "compact";
  }
  return "dense";
}

export function isOddsCollapsedByDefault(tier: DensityTier): boolean {
  return tier !== "comfortable";
}

export function getDensityTierLabel(tier: DensityTier): string {
  switch (tier) {
    case "comfortable":
      return "Comfortable";
    case "compact":
      return "Compact";
    case "dense":
      return "Dense";
  }
}
