# Claw Machine Arcade Art Report

Generated: 2026-12-04T02-16-26Z

## Summary
Upgraded `modes/claw-machine/` with a full arcade cabinet illustration (`ClawCabinetStage.tsx`), articulated 3-prong claw crane with motor trolley and steel cable (`ClawArmArt.tsx`), and 8 seeded SVG plush creatures (`ClawPlushBody.tsx`, `ClawPlushToy.tsx`) featuring palette colors, collars/ribbons, `full` vs `simple` detail toggling via `densityTier`, and `/gallery` registration (`claw-machine.gallery.tsx`). Preserved weighted claw physics, wobble/slip choreography, capsule pile layout, and sound cues.

## Static Markup Verification (50 Seeds)

Command:
```bash
npx tsx -e '... 50-seed ClawPlushToy + ClawCabinetStage + listGalleryArt verification ...'
```

Output:
```json
{
  "seedsTested": 50,
  "uniqueFullSvgs": 50,
  "uniqueSimpleSvgs": 39,
  "creatureKindsObserved": 8,
  "cabinetStageSvgCount": 4,
  "galleryRegisteredModes": [
    "duck-race",
    "claw-machine"
  ],
  "externalUrlsDetected": false
}
```

## Line Counts (`wc -l modes/claw-machine/*`)

```text
  105 modes/claw-machine/ClawArmArt.tsx
  217 modes/claw-machine/ClawCabinetStage.tsx
  183 modes/claw-machine/ClawMachineView.tsx
   69 modes/claw-machine/ClawOddsList.tsx
  121 modes/claw-machine/ClawPlushBody.tsx
   63 modes/claw-machine/ClawPlushToy.tsx
  157 modes/claw-machine/claw-capsule-layout.ts
   23 modes/claw-machine/claw-machine.gallery.tsx
  148 modes/claw-machine/claw-machine.logic.ts
   35 modes/claw-machine/index.ts
  234 modes/claw-machine/useClawMachine.ts
 1355 total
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

✓ Running next.config.ts took 58ms
  Creating an optimized production build ...
✓ Compiled successfully in 4.4s
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 432ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```
