# Gift Box Unboxing Art Report

Generated: 2026-12-04T02-22-38Z

## Summary
Upgraded `modes/gift-box/` with seeded wrapped gift boxes featuring wrapping paper patterns (`dots`, `stripes`, `chevron`, `checker`), satin ribbons, sculpted bows, shake animation, lid pop-off, starburst rays, sparkles, and rising rarity-glowing prize cards (`GiftBoxArt.tsx`, `GiftBoxTile.tsx`), Legendary gold rays, compact numbered wrapped boxes for compact/dense tiers (`GiftBoxDenseGrid.tsx`), and `/gallery` registration (`gift-box.gallery.tsx`).

## Static Markup Verification (50 Seeds)

Command:
```bash
npx tsx -e '... 50-seed gift-box gallery + GiftBoxArt Legendary verification ...'
```

Output:
```json
{
  "seedsTested": 50,
  "uniqueFullSvgs": 50,
  "uniqueSimpleSvgs": 50,
  "legendarySvgCount": 2,
  "galleryModes": [
    "duck-race",
    "claw-machine",
    "slot-machine",
    "spin-wheel",
    "flip-card",
    "gift-box"
  ],
  "externalUrlsDetected": false
}
```

## Line Counts (`wc -l modes/gift-box/*`)

```text
  217 modes/gift-box/GiftBoxArt.tsx
  196 modes/gift-box/GiftBoxDenseGrid.tsx
   80 modes/gift-box/GiftBoxOddsList.tsx
  102 modes/gift-box/GiftBoxTile.tsx
  233 modes/gift-box/GiftBoxView.tsx
   32 modes/gift-box/gift-box.gallery.tsx
  175 modes/gift-box/gift-box.logic.ts
   26 modes/gift-box/index.ts
  224 modes/gift-box/useGiftBox.ts
 1285 total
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

✓ Running next.config.ts took 45ms
  Creating an optimized production build ...
✓ Compiled successfully in 4.1s
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 481ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```
