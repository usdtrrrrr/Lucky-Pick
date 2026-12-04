# Plinko Game-Show Board Art Report

Generated: 2026-12-04T02-25-53Z

## Summary
Upgraded `modes/plinko/` into a game-show pegboard cabinet (`PlinkoBoard.tsx`, `PlinkoSlotsLayer.tsx`, `PlinkoDiscChip.tsx`) featuring a warm wood-grain board, top corner ribbons, illuminated marquee header with chasing LED bulbs, brass pegs with emerald impact flash ripples, neon slot dividers, glossy multi-ring Plinko disc chip, winning slot spotlight cone, numbered narrow/dense slots, and `/gallery` registration (`plinko.gallery.tsx`). Preserved 2D physics, scaled peg geometry, and roster legend.

## Static Markup Verification (50 Seeds)

Command:
```bash
npx tsx -e '... 50-seed plinko gallery + PlinkoBoard verification ...'
```

Output:
```json
{
  "seedsTested": 50,
  "uniqueFullSvgs": 50,
  "uniqueSimpleSvgs": 33,
  "boardSvgCount": 1,
  "galleryModes": [
    "duck-race",
    "claw-machine",
    "slot-machine",
    "spin-wheel",
    "flip-card",
    "gift-box",
    "weighted-draw",
    "plinko"
  ],
  "externalUrlsDetected": false
}
```

## Line Counts (`wc -l modes/plinko/*`)

```text
  210 modes/plinko/PlinkoBoard.tsx
   54 modes/plinko/PlinkoDiscChip.tsx
   69 modes/plinko/PlinkoOddsList.tsx
   53 modes/plinko/PlinkoRosterLegend.tsx
  102 modes/plinko/PlinkoSlotsLayer.tsx
  196 modes/plinko/PlinkoView.tsx
   52 modes/plinko/index.ts
   94 modes/plinko/plinko-effects.ts
  185 modes/plinko/plinko-path.ts
  242 modes/plinko/plinko-physics.ts
   50 modes/plinko/plinko.gallery.tsx
  231 modes/plinko/plinko.logic.ts
  232 modes/plinko/usePlinko.ts
 1770 total
```

All files are strictly under 250 lines.

## Lint (`npm run lint`)

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

Exited with code 0.

## Production Build (`npm run build`)

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 67ms
  Creating an optimized production build ...
✓ Compiled successfully in 4.2s
  Running TypeScript ...
  Finished TypeScript in 5.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 492ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```
