# Flip Card Poker Deck Art Report

Generated: 2026-12-04T02-21-23Z

## Summary
Upgraded `modes/flip-card/` with poker-style cards featuring rounded corners, ornate geometric filigree card backs (`PokerCardBackSvg.tsx`), seeded poker suits and crests (`PokerCardSuitCrest.tsx`), deal-in fan choreography and riffle shuffle deck entrance (`FlipCardTile.tsx`, `FlipCardView.tsx`), gold foil reveal borders with `.lp-shimmer-sweep` holographic shimmer and rarity glow, compact numbered card backs for compact/dense tiers (`FlipCardDenseGrid.tsx`), and `/gallery` registration (`flip-card.gallery.tsx`).

## Static Markup Verification (50 Seeds)

Command:
```bash
npx tsx -e '... 50-seed flip-card gallery + FlipCardTile verification ...'
```

Output:
```json
{
  "seedsTested": 50,
  "uniqueFullSvgs": 50,
  "uniqueSimpleSvgs": 6,
  "tileSvgCount": 3,
  "galleryModes": [
    "duck-race",
    "claw-machine",
    "slot-machine",
    "spin-wheel",
    "flip-card"
  ],
  "externalUrlsDetected": false
}
```

## Line Counts (`wc -l modes/flip-card/*`)

```text
  192 modes/flip-card/FlipCardDenseGrid.tsx
   64 modes/flip-card/FlipCardOddsList.tsx
  162 modes/flip-card/FlipCardTile.tsx
  225 modes/flip-card/FlipCardView.tsx
  133 modes/flip-card/PokerCardBackSvg.tsx
   85 modes/flip-card/PokerCardSuitCrest.tsx
   58 modes/flip-card/flip-card.gallery.tsx
  155 modes/flip-card/flip-card.logic.ts
   25 modes/flip-card/index.ts
  164 modes/flip-card/useFlipCard.ts
 1263 total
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

✓ Running next.config.ts took 57ms
  Creating an optimized production build ...
✓ Compiled successfully in 3.3s
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 507ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```
