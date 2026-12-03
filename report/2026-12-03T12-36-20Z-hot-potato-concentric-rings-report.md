# Hot Potato All-Items Concentric Rings Report

**Generated (UTC):** `2026-12-03T12-36-20Z`

## Summary

- Removed the 16-seat cap (`MAX_HOT_POTATO_SEATS` and `sampleHotPotatoSeats`) so every pool item receives a seat (`buildHotPotatoSeats`).
- Added a pure concentric ring layout helper (`modes/hot-potato/hot-potato-layout.ts`) that places seats on 1 ring (up to 20 items) or 2 staggered concentric rings (21+ items), mathematically guaranteeing zero overlap and preserving a clear central hub.
- Updated `HotPotatoArena` to render small numbered bubbles for `compact` and `dense` tiers, enlarging the active holder bubble and displaying its full name prominently in the center alongside the accelerating fuse and explosion animation.
- Kept every file in `modes/hot-potato/` under 250 lines.

## File Line Counts (`wc -l modes/hot-potato/*`)

```text
  229 modes/hot-potato/HotPotatoArena.tsx
   69 modes/hot-potato/HotPotatoOddsList.tsx
  169 modes/hot-potato/HotPotatoView.tsx
  118 modes/hot-potato/hot-potato-layout.ts
  177 modes/hot-potato/hot-potato.logic.ts
   36 modes/hot-potato/index.ts
  161 modes/hot-potato/useHotPotato.ts
  959 total
```

## Verification Script Output (Counts 2–60)

Verified across counts 2–60 and 3 arena stage dimensions (`320x320`, `520x360`, `560x420`) that:
1. All pool items are seated with zero omissions.
2. No two seat bubbles overlap and every bubble stays inside arena bounds.
3. Every generated pass sequence ends on the weighted drawn item.

```text
All items seated (counts 2-60): 59/59
Pass sequence ends on drawn item (counts 2-60): 59/59
Zero seat overlap & inside bounds across 3 stages: 177/177 (min gap 3.02px)
N=60 @ 520x360: rings=2, seatRadius=12.6px, outerR=157.4px, innerR=127.2px, centerClearR=114.6px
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
✓ Running next.config.ts took 48ms

  Creating an optimized production build ...
✓ Compiled successfully in 4.0s
  Running TypeScript ...
  Finished TypeScript in 5.4s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 430ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

Exit code: `0`
