# Digit Roller Split-Flap Departure Board Report

Generated: 2026-12-04T06:22:50Z

## Summary
- Redesigned `modes/digit-roller/` as a mechanical split-flap departure board built purely with inline SVG and CSS (`app/globals.css`, `DigitReelColumn.tsx`, `SplitFlapBoard.tsx`, `DigitRollerControlsBar.tsx`, `DigitRollerView.tsx`).
- Added a thin brass bezel frame (`data-board-frame="brass"`), dark brushed housing with 4 corner SVG screws (`data-board-housing="dark"`), top engraved label plate (`data-label-plate="true"`), two-half split-flap digit cards with horizontal hinge gap, mechanical hinge shadow (`data-split-flap-hinge-shadow="true"`), per-flap fold animation + mechanical clack ticks, brief warm light flash on digit lock, and a `"Remaining numbers"` counter plate (`data-counter-plate="remaining-numbers"`).
- Split `DigitRollerView.tsx` (now 182 lines) and kept all draw logic, No-repeats toggle, Reset button, and session behavior intact.
- Registered `modes/digit-roller/digit-roller.gallery.tsx` in `modes/gallery-registry.ts`.

## Line Counts (`wc -l modes/digit-roller/*`)
```text
  204 modes/digit-roller/DigitReelColumn.tsx
  124 modes/digit-roller/DigitRollerControlsBar.tsx
   47 modes/digit-roller/DigitRollerGuard.tsx
  182 modes/digit-roller/DigitRollerView.tsx
  184 modes/digit-roller/SplitFlapBoard.tsx
   76 modes/digit-roller/digit-roller.gallery.tsx
  193 modes/digit-roller/digit-roller.logic.ts
   30 modes/digit-roller/index.ts
  227 modes/digit-roller/useDigitRoller.ts
 1267 total
```

## Static-Markup Verification (1, 2, 3, and 4-Digit Ranges & Gallery)
```json
{
  "rangesVerified": [
    {
      "range": "1-9",
      "expectedSlots": 1,
      "drawnLabel": "4",
      "tileCountIdle": 1,
      "tileCountSettled": 1,
      "hingeShadowCount": 1,
      "screwCount": 4,
      "hasBrassFrame": true,
      "hasDarkHousing": true,
      "hasLabelPlate": true,
      "hasCounterPlate": true,
      "hasExternalUrl": false
    },
    {
      "range": "10-99",
      "expectedSlots": 2,
      "drawnLabel": "47",
      "tileCountIdle": 2,
      "tileCountSettled": 2,
      "hingeShadowCount": 2,
      "screwCount": 4,
      "hasBrassFrame": true,
      "hasDarkHousing": true,
      "hasLabelPlate": true,
      "hasCounterPlate": true,
      "hasExternalUrl": false
    },
    {
      "range": "100-999",
      "expectedSlots": 3,
      "drawnLabel": "478",
      "tileCountIdle": 3,
      "tileCountSettled": 3,
      "hingeShadowCount": 3,
      "screwCount": 4,
      "hasBrassFrame": true,
      "hasDarkHousing": true,
      "hasLabelPlate": true,
      "hasCounterPlate": true,
      "hasExternalUrl": false
    },
    {
      "range": "1000-9999",
      "expectedSlots": 4,
      "drawnLabel": "4780",
      "tileCountIdle": 4,
      "tileCountSettled": 4,
      "hingeShadowCount": 4,
      "screwCount": 4,
      "hasBrassFrame": true,
      "hasDarkHousing": true,
      "hasLabelPlate": true,
      "hasCounterPlate": true,
      "hasExternalUrl": false
    }
  ],
  "gallery": {
    "id": "digit-roller",
    "fullHasLabel": true,
    "simpleOmitsText": false,
    "noExternalUrls": true
  },
  "passed": true
}
```

## Lint Output (`npm run lint`)
```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```
(Exit code 0, zero warnings or errors.)

## Build Output (`npm run build`)
```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 60ms
  Creating an optimized production build ...
✓ Compiled successfully in 16.3s
  Running TypeScript ...
  Finished TypeScript in 14.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 557ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick
○  (Static)  prerendered as static content
```
