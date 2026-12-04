# Coin & Dice 3D Casino Felt Art Report

Generated: 2026-12-04T02-28-23Z

## Summary
Upgraded `modes/coin-dice/` with a CSS 3D embossed gold coin (`Coin3D.tsx`) featuring milled ridge slices, engraved laurel wreath & crest SVG, and `.lp-shimmer-sweep` shine sweep; a rounded ivory 3D die (`Dice3D.tsx`) with recessed ink pip emblems; a casino green felt table backdrop (`CoinDiceFeltTable.tsx`, `CoinDiceView.tsx`) with dynamic airborne cast shadows, landing bounce, and felt dust puffs; and `/gallery` registration (`coin-dice.gallery.tsx`).

## Static Markup Verification (50 Seeds)

Command:
```bash
npx tsx -e '... 50-seed coin-dice gallery + Coin3D + Dice3D verification ...'
```

Output:
```json
{
  "seedsTested": 50,
  "uniqueFullSvgs": 50,
  "uniqueSimpleSvgs": 22,
  "coinSvgCount": 2,
  "diceSvgCount": 6,
  "galleryModes": [
    "duck-race",
    "claw-machine",
    "slot-machine",
    "spin-wheel",
    "flip-card",
    "gift-box",
    "weighted-draw",
    "plinko",
    "hot-potato",
    "coin-dice"
  ],
  "externalUrlsDetected": false
}
```

## Line Counts (`wc -l modes/coin-dice/*`)

```text
  112 modes/coin-dice/Coin3D.tsx
   79 modes/coin-dice/CoinDiceFeltTable.tsx
   64 modes/coin-dice/CoinDiceOddsList.tsx
  235 modes/coin-dice/CoinDiceView.tsx
  104 modes/coin-dice/Dice3D.tsx
   45 modes/coin-dice/coin-dice.gallery.tsx
  233 modes/coin-dice/coin-dice.logic.ts
   34 modes/coin-dice/index.ts
  179 modes/coin-dice/useCoinDice.ts
 1085 total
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

✓ Running next.config.ts took 54ms
  Creating an optimized production build ...
✓ Compiled successfully in 4.1s
  Running TypeScript ...
  Finished TypeScript in 4.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 467ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```
