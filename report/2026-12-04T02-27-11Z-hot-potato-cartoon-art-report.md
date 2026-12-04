# Hot Potato Cartoon Bomb & Avatar Art Report

Generated: 2026-12-04T02-27-11Z

## Summary
Upgraded `modes/hot-potato/` with a cartoon cast-iron bomb featuring worried expressive eyes, nervous brow, animated sweat drops, burning sparking shortening fuse, and comic `BOOM!` starburst with debris/smoke (`HotPotatoBombArt.tsx`), seeded cartoon participant avatars with skin tones, hairstyles, panic expressions, and compact avatar dots for compact/dense tiers (`HotPotatoAvatar.tsx`, `HotPotatoArena.tsx`), pulsing red edge vignette as the fuse nears zero, and `/gallery` registration (`hot-potato.gallery.tsx`).

## Static Markup Verification (50 Seeds)

Command:
```bash
npx tsx -e '... 50-seed hot-potato gallery + HotPotatoBombArt verification ...'
```

Output:
```json
{
  "seedsTested": 50,
  "uniqueFullSvgs": 50,
  "uniqueSimpleSvgs": 49,
  "bombSvgCount": 1,
  "galleryModes": [
    "duck-race",
    "claw-machine",
    "slot-machine",
    "spin-wheel",
    "flip-card",
    "gift-box",
    "weighted-draw",
    "plinko",
    "hot-potato"
  ],
  "externalUrlsDetected": false
}
```

## Line Counts (`wc -l modes/hot-potato/*`)

```text
  203 modes/hot-potato/HotPotatoArena.tsx
  113 modes/hot-potato/HotPotatoAvatar.tsx
  147 modes/hot-potato/HotPotatoBombArt.tsx
   69 modes/hot-potato/HotPotatoOddsList.tsx
  169 modes/hot-potato/HotPotatoView.tsx
  118 modes/hot-potato/hot-potato-layout.ts
   28 modes/hot-potato/hot-potato.gallery.tsx
  177 modes/hot-potato/hot-potato.logic.ts
   36 modes/hot-potato/index.ts
  161 modes/hot-potato/useHotPotato.ts
 1221 total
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
✓ Compiled successfully in 4.5s
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 476ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```
