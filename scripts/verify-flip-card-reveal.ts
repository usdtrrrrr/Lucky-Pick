// scripts/verify-flip-card-reveal.ts — Verify label-fit across 50 Vietnamese names and clamped popouts for N=2..60
import assert from "node:assert/strict";
import poolsData from "../data/pools.mock.json";
import { computeClampedPopoutRect } from "../lib/pick/popout-rect";
import { computeTileRects } from "../lib/pick/tile-grid-geometry";
import { computeTileGridLayout } from "../lib/pick/tile-grid-layout";
import { fitLabelToTile } from "../lib/pick/tile-label-fit";

const studentPool = poolsData.find((p) => p.id === "pool_10a1_50");
assert(studentPool && studentPool.items.length === 50, "Expected 50-student pool_10a1_50");

const TILE_SIZES: Array<[number, number]> = [
  [54, 64],
  [72, 86],
  [96, 114],
  [120, 142],
  [148, 166],
];

console.log("=== Task B Verification: Vietnamese Label-Fit (50 students x 5 tile sizes) ===");
for (const [w, h] of TILE_SIZES) {
  let minFont = Infinity;
  let maxLinesSeen = 0;
  let truncatedCount = 0;

  for (const item of studentPool.items) {
    const fitted = fitLabelToTile(item.label, w, h);
    assert(fitted.fontSizePx >= 9, `[${w}x${h}] "${item.label}" fontSize=${fitted.fontSizePx} < 9px`);
    assert(fitted.lines.length >= 1, `[${w}x${h}] "${item.label}" produced 0 lines`);
    assert(
      fitted.lineHeight >= 1.25,
      `[${w}x${h}] "${item.label}" lineHeight=${fitted.lineHeight} too tight for diacritics`
    );
    assert(
      fitted.textBlockHeight <= fitted.contentHeight + 0.05,
      `[${w}x${h}] "${item.label}" textBlockHeight=${fitted.textBlockHeight.toFixed(1)} > contentH=${fitted.contentHeight}`
    );
    if (fitted.fontSizePx < minFont) minFont = fitted.fontSizePx;
    if (fitted.lines.length > maxLinesSeen) maxLinesSeen = fitted.lines.length;
    if (fitted.truncated) truncatedCount += 1;
  }

  console.log(
    `[tile ${String(w).padStart(3)}x${String(h).padStart(3)}] 50/50 valid | minFont=${minFont}px | maxLines=${maxLinesSeen} | truncated=${truncatedCount}/50 PASS`
  );
}

console.log("\n=== Task B Verification: Clamped Popout Rects (N=2..60 across stage sizes) ===");
const STAGES: Array<[number, number]> = [
  [640, 360],
  [880, 420],
  [1200, 680],
];
const PADDING = 10;

for (const [stageW, stageH] of STAGES) {
  let totalCellsChecked = 0;
  let clampedCells = 0;

  for (let n = 2; n <= 60; n += 1) {
    const layout = computeTileGridLayout({
      itemCount: n,
      stageWidth: stageW,
      stageHeight: stageH,
      aspectRatio: 0.84,
      maxTileWidth: 140,
      maxTileHeight: 168,
    });
    const gridLeft = Math.max(0, (stageW - layout.totalWidth) / 2);
    const gridTop = Math.max(0, (stageH - layout.totalHeight) / 2);
    const rects = computeTileRects(layout, n);

    for (const r of rects) {
      const cell = {
        x: gridLeft + r.x,
        y: gridTop + r.y,
        width: r.width,
        height: r.height,
      };
      const pop = computeClampedPopoutRect(cell, { width: stageW, height: stageH }, {
        scale: 1.85,
        minWidth: 132,
        minHeight: 158,
        padding: PADDING,
      });

      assert(pop.x >= PADDING - 0.05, `[${stageW}x${stageH} N=${n}] pop.x=${pop.x} < pad`);
      assert(pop.y >= PADDING - 0.05, `[${stageW}x${stageH} N=${n}] pop.y=${pop.y} < pad`);
      assert(
        pop.x + pop.width <= stageW - PADDING + 0.05,
        `[${stageW}x${stageH} N=${n}] right edge exceeded stage`
      );
      assert(
        pop.y + pop.height <= stageH - PADDING + 0.05,
        `[${stageW}x${stageH} N=${n}] bottom edge exceeded stage`
      );
      assert(
        pop.width >= cell.width - 0.05 && pop.height >= cell.height - 0.05,
        `[${stageW}x${stageH} N=${n}] popout smaller than cell`
      );

      totalCellsChecked += 1;
      if (pop.clampedToStage) clampedCells += 1;
    }
  }

  console.log(
    `[stage ${stageW}x${stageH}] N=2..60 (${totalCellsChecked} cells) | 100% enlarged & inside bounds | edgeClamped=${clampedCells} PASS`
  );
}

console.log("ALL FLIP CARD REVEAL & POPOUT ASSERTIONS PASSED");
