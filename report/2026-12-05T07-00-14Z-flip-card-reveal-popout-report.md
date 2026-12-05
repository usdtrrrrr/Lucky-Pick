# Flip Card On-Card Reveal & Clamped Popout Report (2026-12-05T07-00-14Z)

## Summary
- Added pure `fitLabelToTile` helper (`lib/pick/tile-label-fit.ts`) and shared `FittedTileName` component (`components/pick/FittedTileName.tsx`) enforcing a 9px minimum font floor, word wrapping with ellipsis, and `>= 1.25` line-height + `0.36em` vertical buffer so Vietnamese diacritics never clip.
- Added pure `computeClampedPopoutRect` helper (`lib/pick/popout-rect.ts`) enlarging revealed tiles in place while clamping `(x, y, width, height)` inside padded stage bounds.
- Updated `FlipCardDenseGrid.tsx`, `FlipCardPopoutCard.tsx`, `FlipCardTile.tsx`, and `FlipCardView.tsx` to display the winner's name directly on the card face without `#number` badges or checkmarks, remove the centered overlay panel, and pop the winning card out in place with gold glow clamped to the stage.

## Verification Script Output (`npx tsx scripts/verify-flip-card-reveal.ts`)
```text
=== Task B Verification: Vietnamese Label-Fit (50 students x 5 tile sizes) ===
[tile  54x 64] 50/50 valid | minFont=11px | maxLines=3 | truncated=0/50 PASS
[tile  72x 86] 50/50 valid | minFont=15px | maxLines=3 | truncated=0/50 PASS
[tile  96x114] 50/50 valid | minFont=18px | maxLines=3 | truncated=0/50 PASS
[tile 120x142] 50/50 valid | minFont=18px | maxLines=3 | truncated=0/50 PASS
[tile 148x166] 50/50 valid | minFont=18px | maxLines=2 | truncated=0/50 PASS

=== Task B Verification: Clamped Popout Rects (N=2..60 across stage sizes) ===
[stage 640x360] N=2..60 (1829 cells) | 100% enlarged & inside bounds | edgeClamped=1030 PASS
[stage 880x420] N=2..60 (1829 cells) | 100% enlarged & inside bounds | edgeClamped=1018 PASS
[stage 1200x680] N=2..60 (1829 cells) | 100% enlarged & inside bounds | edgeClamped=782 PASS
ALL FLIP CARD REVEAL & POPOUT ASSERTIONS PASSED
```

## File Line Counts (`wc -l`)
```text
   30 lib/pick/density.ts
   44 lib/pick/focus-session.ts
   56 lib/pick/header-session.ts
  104 lib/pick/popout-rect.ts
   96 lib/pick/tile-grid-geometry.ts
  163 lib/pick/tile-grid-layout.ts
  179 lib/pick/tile-label-fit.ts
   44 components/pick/FittedTileName.tsx
   81 modes/flip-card/flip-card-pacing.ts
  155 modes/flip-card/flip-card.logic.ts
   25 modes/flip-card/index.ts
  226 modes/flip-card/useFlipCard.ts
  232 modes/flip-card/FlipCardDenseGrid.tsx
   64 modes/flip-card/FlipCardOddsList.tsx
   80 modes/flip-card/FlipCardPopoutCard.tsx
  193 modes/flip-card/FlipCardTile.tsx
  244 modes/flip-card/FlipCardView.tsx
  133 modes/flip-card/PokerCardBackSvg.tsx
   85 modes/flip-card/PokerCardSuitCrest.tsx
   58 modes/flip-card/flip-card.gallery.tsx
 2292 total
```

## Literal Lint Output (`npm run lint`)
```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## Literal Build Output (`npm run build`)
```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 57ms
  Creating an optimized production build ...
✓ Compiled successfully in 5.9s
  Running TypeScript ...
  Finished TypeScript in 6.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 593ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /gallery/ui
├ ○ /lists
└ ○ /pick
○  (Static)  prerendered as static content
```

## Git Diff Stat (`git diff --stat`)
```text
 components/index.ts                   |   1 +
 modes/flip-card/FlipCardDenseGrid.tsx | 124 +++++++++++++++----------------
 modes/flip-card/FlipCardTile.tsx      | 117 ++++++++++++-----------------
 modes/flip-card/FlipCardView.tsx      | 135 ++++++++++++++++++----------------
 4 files changed, 179 insertions(+), 198 deletions(-)
```
