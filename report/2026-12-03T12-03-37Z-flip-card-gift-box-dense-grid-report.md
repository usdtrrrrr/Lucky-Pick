# Flip Card & Gift Box Compact/Dense Self-Fitting Grid Report

- **Timestamp (UTC)**: `2026-12-03T12-03-37Z`
- **Scope**: Pure self-fitting grid layout calculator (`lib/pick/tile-grid-layout.ts`), ResizeObserver stage measurement hook (`hooks/useElementSize.ts`), compact and dense viewport-fit tile grids for `flip-card` and `gift-box` showing numbers only until revealed and full winner names large once revealed, keeping the `comfortable` layout unchanged and respecting `prefers-reduced-motion`.

## Summary of Changes

- **Pure layout helper (`lib/pick/tile-grid-layout.ts`)**:
  - `computeTileGridLayout` evaluates candidate column counts `1..itemCount` and adaptive gaps against available `stageWidth` and `stageHeight`, flooring tile dimensions to guarantee `totalWidth <= stageWidth` and `totalHeight <= stageHeight`, zero overlap, faithful tile aspect ratio, and minimum tile size (`DEFAULT_MIN_TILE_SIZE = 36`).
  - `computeTileRects` and `hasOverlappingTileRects` expose exact tile geometry for verification.
- **Stage measurement (`hooks/useElementSize.ts`)**:
  - Added `useElementSize` hook (re-exported from `hooks/index.ts`) using `ResizeObserver` so both modes compute grid columns, rows, and tile dimensions directly from their live stage container without sibling-mode imports.
- **Flip Card (`modes/flip-card/`)**:
  - Added `FlipCardDenseGrid.tsx` for `compact` and `dense` tiers: renders all items at once in a self-fitting grid with no vertical page scroll, number-only card faces until flipped, and a large centered reveal spotlight displaying the full winner label, card number, weight, and odds once revealed.
  - Extracted `FlipCardOddsList.tsx` and updated `FlipCardView.tsx` so `comfortable` (`<= 12` items) keeps its existing layout unchanged.
- **Gift Box (`modes/gift-box/`)**:
  - Added `GiftBoxDenseGrid.tsx` for `compact` and `dense` tiers: renders all gift boxes at once in a self-fitting square grid with number-only tiles until opened, preserving shake/open animation callbacks and `prefers-reduced-motion`, and showing the full prize label large with rarity tier once opened.
  - Updated `GiftBoxView.tsx` and `GiftBoxOddsList.tsx` so `comfortable` keeps its existing layout unchanged and compact/dense fit cleanly inside the viewport stage (including Present mode via `modes/PickWorkspace.tsx`).

## Verification Script Output (Counts 2–60)

```text
=== Self-Fitting Tile Grid Verification (counts 2..60, minTileSize=36px) ===
  flip-card (960x440) | failures=0 | minTile=69x83px | maxGrid=12x5
    samples: n=2:2x1(140x166,g=10) | n=13:7x2(128x153,g=10) | n=30:10x3(88x105,g=8) | n=45:12x4(74x88,g=6) | n=60:12x5(69x83,g=6)
  gift-box  (960x440) | failures=0 | minTile=74x74px | maxGrid=12x5
    samples: n=2:2x1(148x148,g=10) | n=13:5x3(140x140,g=10) | n=30:8x4(104x104,g=8) | n=45:9x5(83x83,g=6) | n=60:12x5(74x74,g=6)
  flip-card (720x380) | failures=0 | minTile=54x64px | maxGrid=12x5
    samples: n=2:2x1(140x166,g=10) | n=13:5x3(100x120,g=10) | n=30:8x4(74x89,g=8) | n=45:9x5(59x71,g=6) | n=60:12x5(54x64,g=6)
  gift-box  (720x380) | failures=0 | minTile=58x58px | maxGrid=11x6
    samples: n=2:2x1(148x148,g=10) | n=13:5x3(120x120,g=10) | n=30:8x4(83x83,g=8) | n=45:9x5(71x71,g=6) | n=60:10x6(58x58,g=6)
PASS: all 236 checks (counts 2..60 across 4 stage/mode configs) fit inside stage with 0 overlaps and >= 36px tiles.
```

## Lint Output (`npm run lint`)

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

Exit code: `0`

## Build Output (`npm run build`)

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 44ms
  Creating an optimized production build ...
✓ Compiled successfully in 3.8s
  Running TypeScript ...
  Finished TypeScript in 6.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 433ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

Exit code: `0`

## Line Counts of Changed & Created Files (All < 250 lines)

```text
  246 lib/pick/tile-grid-layout.ts
   56 hooks/useElementSize.ts
   21 hooks/index.ts
  238 modes/PickWorkspace.tsx
  181 modes/flip-card/FlipCardDenseGrid.tsx
   72 modes/flip-card/FlipCardOddsList.tsx
  214 modes/flip-card/FlipCardView.tsx
  231 modes/gift-box/GiftBoxDenseGrid.tsx
   91 modes/gift-box/GiftBoxOddsList.tsx
  233 modes/gift-box/GiftBoxView.tsx
 1583 total
```
