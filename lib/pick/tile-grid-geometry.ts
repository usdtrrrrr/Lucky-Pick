// lib/pick/tile-grid-geometry.ts — Cell sizing and rectangle geometry helpers for self-fitting tile grids
import type { TileGridLayout } from "./tile-grid-layout";

export interface TileRect {
  index: number;
  col: number;
  row: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function resolveDefaultTileGap(itemCount: number): number {
  if (itemCount > 36) return 6;
  if (itemCount > 18) return 8;
  return 10;
}

export function fitTileInCell(
  cellWidth: number,
  cellHeight: number,
  aspectRatio: number,
  minTileSize: number,
  maxTileWidth: number,
  maxTileHeight: number
): { tileWidth: number; tileHeight: number } {
  const boundedCellW = Math.min(cellWidth, maxTileWidth);
  const boundedCellH = Math.min(cellHeight, maxTileHeight);
  if (boundedCellW <= 0 || boundedCellH <= 0) {
    return { tileWidth: 0, tileHeight: 0 };
  }

  let width = boundedCellW;
  let height = width / aspectRatio;
  if (height > boundedCellH) {
    height = boundedCellH;
    width = height * aspectRatio;
  }

  let tileWidth = Math.floor(width);
  let tileHeight = Math.floor(height);

  if (Math.min(tileWidth, tileHeight) < minTileSize) {
    const relaxedWidth = Math.floor(boundedCellW);
    const relaxedHeight = Math.floor(boundedCellH);
    if (
      Math.min(relaxedWidth, relaxedHeight) > Math.min(tileWidth, tileHeight)
    ) {
      tileWidth = relaxedWidth;
      tileHeight = relaxedHeight;
    }
  }

  return {
    tileWidth: Math.max(0, tileWidth),
    tileHeight: Math.max(0, tileHeight),
  };
}

export function computeTileRects(
  layout: TileGridLayout,
  itemCount: number
): TileRect[] {
  const rects: TileRect[] = [];
  for (let index = 0; index < itemCount; index += 1) {
    const col = index % layout.columns;
    const row = Math.floor(index / layout.columns);
    rects.push({
      index,
      col,
      row,
      x: col * (layout.tileWidth + layout.gap),
      y: row * (layout.tileHeight + layout.gap),
      width: layout.tileWidth,
      height: layout.tileHeight,
    });
  }
  return rects;
}

export function hasOverlappingTileRects(rects: TileRect[]): boolean {
  for (let i = 0; i < rects.length; i += 1) {
    const a = rects[i];
    for (let j = i + 1; j < rects.length; j += 1) {
      const b = rects[j];
      const separated =
        a.x + a.width <= b.x ||
        b.x + b.width <= a.x ||
        a.y + a.height <= b.y ||
        b.y + b.height <= a.y;
      if (!separated) return true;
    }
  }
  return false;
}
