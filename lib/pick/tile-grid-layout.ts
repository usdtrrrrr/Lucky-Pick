// lib/pick/tile-grid-layout.ts — Pure self-fitting tile grid layout calculator for compact and dense pick stages

export interface TileGridLayoutInput {
  itemCount: number;
  stageWidth: number;
  stageHeight: number;
  aspectRatio?: number;
  minTileSize?: number;
  maxTileWidth?: number;
  maxTileHeight?: number;
  gap?: number;
}

export interface TileGridLayout {
  columns: number;
  rows: number;
  tileWidth: number;
  tileHeight: number;
  gap: number;
  totalWidth: number;
  totalHeight: number;
  fitsStage: boolean;
  meetsMinSize: boolean;
}

import {
  computeTileRects,
  fitTileInCell,
  hasOverlappingTileRects,
  resolveDefaultTileGap,
  type TileRect,
} from "./tile-grid-geometry";

export type { TileRect };
export { computeTileRects, hasOverlappingTileRects };

export const DEFAULT_MIN_TILE_SIZE = 36;
export const DEFAULT_MAX_TILE_WIDTH = 152;
export const DEFAULT_MAX_TILE_HEIGHT = 176;

export function computeTileGridLayout({
  itemCount,
  stageWidth,
  stageHeight,
  aspectRatio = 1,
  minTileSize = DEFAULT_MIN_TILE_SIZE,
  maxTileWidth = DEFAULT_MAX_TILE_WIDTH,
  maxTileHeight = DEFAULT_MAX_TILE_HEIGHT,
  gap,
}: TileGridLayoutInput): TileGridLayout {
  const safeCount = Math.max(0, Math.floor(itemCount));
  const safeWidth = Math.max(0, Math.floor(stageWidth));
  const safeHeight = Math.max(0, Math.floor(stageHeight));
  const safeAspect =
    Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 1;

  if (safeCount === 0 || safeWidth === 0 || safeHeight === 0) {
    return {
      columns: 1,
      rows: safeCount > 0 ? safeCount : 0,
      tileWidth: 0,
      tileHeight: 0,
      gap: gap ?? resolveDefaultTileGap(safeCount),
      totalWidth: 0,
      totalHeight: 0,
      fitsStage: true,
      meetsMinSize: false,
    };
  }

  const preferredGap = Math.max(0, Math.floor(gap ?? resolveDefaultTileGap(safeCount)));
  const candidateGaps =
    gap !== undefined
      ? [preferredGap]
      : Array.from(new Set([preferredGap, Math.min(preferredGap, 6), Math.min(preferredGap, 4)]));

  let best: TileGridLayout | null = null;
  let bestScore = -Infinity;

  for (const currentGap of candidateGaps) {
    for (let columns = 1; columns <= safeCount; columns += 1) {
      const rows = Math.ceil(safeCount / columns);
      const availWidth = safeWidth - currentGap * (columns - 1);
      const availHeight = safeHeight - currentGap * (rows - 1);
      if (availWidth <= 0 || availHeight <= 0) {
        continue;
      }

      const { tileWidth, tileHeight } = fitTileInCell(
        availWidth / columns,
        availHeight / rows,
        safeAspect,
        minTileSize,
        maxTileWidth,
        maxTileHeight
      );
      if (tileWidth <= 0 || tileHeight <= 0) {
        continue;
      }

      const totalWidth = columns * tileWidth + (columns - 1) * currentGap;
      const totalHeight = rows * tileHeight + (rows - 1) * currentGap;
      const fitsStage = totalWidth <= safeWidth && totalHeight <= safeHeight;
      const minDim = Math.min(tileWidth, tileHeight);
      const meetsMinSize = minDim >= minTileSize;
      const area = tileWidth * tileHeight;
      const emptySlots = columns * rows - safeCount;
      const actualAspect = tileWidth / tileHeight;
      const aspectDeviation = Math.abs(Math.log(actualAspect / safeAspect));
      const stageAspect = safeWidth / safeHeight;
      const gridOrientationDiff = Math.abs(
        Math.log((columns / rows) / stageAspect)
      );
      const gapPenalty = (preferredGap - currentGap) * 40;
      const score =
        (fitsStage ? 1_000_000_000 : 0) +
        (meetsMinSize ? 100_000_000 : minDim * 1_000_000) +
        area * 10 +
        minDim * 45 -
        aspectDeviation * 35_000 -
        gridOrientationDiff * 25 -
        emptySlots * 4 -
        gapPenalty;

      if (score > bestScore) {
        bestScore = score;
        best = {
          columns,
          rows,
          tileWidth,
          tileHeight,
          gap: currentGap,
          totalWidth,
          totalHeight,
          fitsStage,
          meetsMinSize,
        };
      }
    }

    if (best && best.fitsStage && best.meetsMinSize) {
      break;
    }
  }

  if (best) return best;

  const cols = Math.ceil(Math.sqrt(safeCount));
  const rows = Math.ceil(safeCount / cols);
  const w = Math.max(1, Math.floor(safeWidth / cols));
  const h = Math.max(1, Math.floor(safeHeight / rows));
  return {
    columns: cols,
    rows,
    tileWidth: w,
    tileHeight: h,
    gap: 0,
    totalWidth: cols * w,
    totalHeight: rows * h,
    fitsStage: cols * w <= safeWidth && rows * h <= safeHeight,
    meetsMinSize: Math.min(w, h) >= minTileSize,
  };
}
