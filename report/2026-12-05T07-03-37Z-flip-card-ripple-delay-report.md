# Flip Card Outward Ripple & presentationDelayMs Report (2026-12-05T07-03-37Z)

## Summary
- Added `presentationDelayMs?: number` to `ModePickResult` (`types/domain.ts`) and updated `usePickStageActions` and `PickWorkspace` so modal opening honors `presentationDelayMs` and flushes immediately (`0ms`) when the user triggers Skip.
- Added pure outward ripple ordering & <=3s schedule helpers (`lib/pick/reveal-ripple.ts`) and persisted toggle preference defaulting ON (`lib/pick/reveal-rest-preference.ts`).
- Wired `useFlipCardRipple`, `assignRemainingCardItems`, `FlipCardComfortableStage`, `FlipCardDenseGrid`, `FlipCardTile`, and `FlipCardView` with the persisted "Reveal the rest" toggle, outward distance ripple of dimmed non-winner cards capped at `3000ms`, immediate reveal on reduced motion, and `Space`/tap skipping.

## Verification Script Output (`npx tsx scripts/verify-flip-card-ripple.ts`)
```text
=== Task C Verification: Flip Card Outward Ripple & presentationDelayMs ===
[N= 2 cols= 4] covers=1/1 nondecreasing=true | epicWave=1583ms <= 3000ms | modalDelay=2583ms PASS
[N= 3 cols= 4] covers=2/2 nondecreasing=true | epicWave=1637ms <= 3000ms | modalDelay=2637ms PASS
[N= 6 cols= 4] covers=5/5 nondecreasing=true | epicWave=1797ms <= 3000ms | modalDelay=2797ms PASS
[N=12 cols= 4] covers=11/11 nondecreasing=true | epicWave=2117ms <= 3000ms | modalDelay=3117ms PASS
[N=24 cols= 6] covers=23/23 nondecreasing=true | epicWave=2756ms <= 3000ms | modalDelay=3756ms PASS
[N=30 cols= 6] covers=29/29 nondecreasing=true | epicWave=3000ms <= 3000ms | modalDelay=4000ms PASS
[N=50 cols=10] covers=49/49 nondecreasing=true | epicWave=3000ms <= 3000ms | modalDelay=4000ms PASS
[N=60 cols=10] covers=59/59 nondecreasing=true | epicWave=3000ms <= 3000ms | modalDelay=4000ms PASS
ALL FLIP CARD RIPPLE ASSERTIONS PASSED (72 drama schedules verified)
```

## File Line Counts (`wc -l`)
```text
    96 types/domain.ts
    30 lib/pick/density.ts
    44 lib/pick/focus-session.ts
    56 lib/pick/header-session.ts
   104 lib/pick/popout-rect.ts
    25 lib/pick/reveal-rest-preference.ts
   119 lib/pick/reveal-ripple.ts
    96 lib/pick/tile-grid-geometry.ts
   163 lib/pick/tile-grid-layout.ts
   179 lib/pick/tile-label-fit.ts
   128 modes/usePickStageActions.ts
   250 modes/PickWorkspace.tsx
    81 modes/flip-card/flip-card-pacing.ts
   184 modes/flip-card/flip-card.logic.ts
    25 modes/flip-card/index.ts
   205 modes/flip-card/useFlipCard.ts
   178 modes/flip-card/useFlipCardRipple.ts
   187 modes/flip-card/FlipCardComfortableStage.tsx
   242 modes/flip-card/FlipCardDenseGrid.tsx
    64 modes/flip-card/FlipCardOddsList.tsx
    80 modes/flip-card/FlipCardPopoutCard.tsx
   197 modes/flip-card/FlipCardTile.tsx
   145 modes/flip-card/FlipCardView.tsx
   133 modes/flip-card/PokerCardBackSvg.tsx
    85 modes/flip-card/PokerCardSuitCrest.tsx
    58 modes/flip-card/flip-card.gallery.tsx
  3154 total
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

✓ Running next.config.ts took 42ms
  Creating an optimized production build ...
✓ Compiled successfully in 5.3s
  Running TypeScript ...
  Finished TypeScript in 9.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 531ms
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
 modes/PickWorkspace.tsx               |  31 +++---
 modes/flip-card/FlipCardDenseGrid.tsx |  16 ++-
 modes/flip-card/FlipCardTile.tsx      |  18 ++--
 modes/flip-card/FlipCardView.tsx      | 183 ++++++++--------------------------
 modes/flip-card/flip-card.logic.ts    |  29 ++++++
 modes/flip-card/useFlipCard.ts        | 175 ++++++++++++++------------------
 modes/usePickStageActions.ts          |  46 +++++++--
 types/domain.ts                       |   1 +
 8 files changed, 227 insertions(+), 272 deletions(-)
```
