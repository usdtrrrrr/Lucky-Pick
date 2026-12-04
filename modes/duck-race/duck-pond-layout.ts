// modes/duck-race/duck-pond-layout.ts — Pure layout math for single and side-by-side twin-pond duck race lanes
import type { DensityTier } from "@/types";
import type { DuckLane } from "./duck-race.logic";

export interface DenseDuckLaneLayout {
  pondCount: 1 | 2;
  rowsPerPond: number;
  pondWidth: number;
  laneHeight: number;
  gap: number;
  totalHeight: number;
  duckHeight: number;
  duckWidth: number;
  fitsStage: boolean;
}

export interface PondLaneSlice {
  pondIndex: 0 | 1;
  lanes: DuckLane[];
}

export const TWIN_POND_GAP_PX = 12;
export const COMPACT_MIN_SINGLE_COL_LANE_PX = 18;
export const MIN_POND_DUCK_HEIGHT_PX = 12;

function computeColumnMetrics(
  rowCount: number,
  stageHeight: number
): { laneHeight: number; gap: number; totalHeight: number } {
  const safeRows = Math.max(1, rowCount);
  const safeHeight = Math.max(1, stageHeight);
  const preferredGap = safeRows > 36 ? 1 : safeRows > 20 ? 2 : 3;
  const candidateGaps = Array.from(new Set([preferredGap, 2, 1, 0]));

  for (const gap of candidateGaps) {
    const avail = safeHeight - gap * (safeRows - 1);
    const rawLaneHeight = Math.floor(avail / safeRows);
    if (rawLaneHeight >= MIN_POND_DUCK_HEIGHT_PX || gap === 0) {
      const laneHeight = Math.max(1, Math.min(28, rawLaneHeight));
      const totalHeight = safeRows * laneHeight + (safeRows - 1) * gap;
      return { laneHeight, gap, totalHeight };
    }
  }

  const laneHeight = Math.max(1, Math.min(28, Math.floor(safeHeight / safeRows)));
  return { laneHeight, gap: 0, totalHeight: safeRows * laneHeight };
}

export function computeDenseDuckLaneLayout(
  laneCount: number,
  stageHeight: number,
  densityTier?: DensityTier,
  stageWidth = 640
): DenseDuckLaneLayout {
  const safeCount = Math.max(1, Math.floor(laneCount));
  const safeHeight = Math.max(1, Math.floor(stageHeight));
  const safeWidth = Math.max(160, Math.floor(stageWidth));
  const effectiveTier: DensityTier =
    densityTier ??
    (safeCount <= 12
      ? "comfortable"
      : safeCount <= 30
        ? "compact"
        : "dense");

  const singleMetrics = computeColumnMetrics(safeCount, safeHeight);
  const keepSingleColumn =
    safeCount <= 1 ||
    (effectiveTier !== "dense" &&
      singleMetrics.laneHeight >= COMPACT_MIN_SINGLE_COL_LANE_PX);

  const pondCount: 1 | 2 = keepSingleColumn ? 1 : 2;
  const rowsPerPond =
    pondCount === 1 ? safeCount : Math.ceil(safeCount / 2);
  const metrics =
    pondCount === 1
      ? singleMetrics
      : computeColumnMetrics(rowsPerPond, safeHeight);

  const pondWidth =
    pondCount === 2
      ? Math.max(80, Math.floor((safeWidth - TWIN_POND_GAP_PX) / 2))
      : safeWidth;

  const duckHeight =
    metrics.laneHeight >= MIN_POND_DUCK_HEIGHT_PX
      ? Math.min(
          24,
          Math.max(
            MIN_POND_DUCK_HEIGHT_PX,
            Math.floor(metrics.laneHeight * 0.9)
          )
        )
      : Math.max(4, metrics.laneHeight);
  const duckWidth = Math.max(
    MIN_POND_DUCK_HEIGHT_PX,
    Math.round(duckHeight * 1.32)
  );

  return {
    pondCount,
    rowsPerPond,
    pondWidth,
    laneHeight: metrics.laneHeight,
    gap: metrics.gap,
    totalHeight: metrics.totalHeight,
    duckHeight,
    duckWidth,
    fitsStage:
      metrics.totalHeight <= safeHeight && duckHeight <= metrics.laneHeight,
  };
}

export function splitLanesIntoPonds(
  lanes: DuckLane[],
  pondCount: 1 | 2
): PondLaneSlice[] {
  if (pondCount === 1 || lanes.length <= 1) {
    return [{ pondIndex: 0, lanes }];
  }
  const midpoint = Math.ceil(lanes.length / 2);
  return [
    { pondIndex: 0, lanes: lanes.slice(0, midpoint) },
    { pondIndex: 1, lanes: lanes.slice(midpoint) },
  ];
}
