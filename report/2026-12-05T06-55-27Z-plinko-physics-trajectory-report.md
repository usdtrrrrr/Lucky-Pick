# Plinko Physics & Trajectory Report (2026-12-05T06-55-27Z)

## Summary
- Updated `computePlinkoGeometry` (`modes/plinko/plinko.logic.ts`) so `ballRadius + pegRadius > pegSpacingX / 4` (corridor-free), `2 * (ballRadius + pegRadius) < pegSpacingX` and `< staggered diagonal distance` (jam-free), and `pegRows >= 14` (14 rows up to 24 slots, 16 rows above 24 slots).
- Updated `PlinkoBoard.tsx` to render brass pegs at exact physics `pegRadius` with a radial brass gradient and top-left specular highlight, replacing the fixed center drop ring with a full-width drop rail.
- Updated `modes/plinko/plinko-path.ts` (`samplePlinkoStartXWorld`, `measurePlinkoTrajectory`, `createPlinkoDropPlanForSlot`) to launch 15–40% laterally away from the winning slot with randomized initial `vx`, raise `MAX_CANDIDATE_DROPS` to 240, enforce `>= 8` peg hits, `>= 3` direction changes, and `>= 15%` lateral travel, keeping late-row steering strictly as a last-resort fallback.
- Optimized `plinko-physics.ts` and `plinko-collisions.ts` with row-bucketed peg lookups and Y-reach divider pruning.

## Verification Script Output (`npx tsx scripts/verify-plinko-physics.ts`)
```text
=== Plinko Physics & Trajectory Verification (1000 drops each) ===
[N= 3] rows=14 cols=18 ballR=7.60 pegR=4.10 sumR=11.70 > sp/4=8.24 | minHits=8 minTurns=3 minLat=15.3% startOff>=15.0% | landed=100% steerFB=0/1000 avgCand=4.6 maxProbDiff=2.10% zMax=1.39 PASS
[N=12] rows=14 cols=19 ballR=7.09 pegR=4.10 sumR=11.19 > sp/4=7.83 | minHits=12 minTurns=3 minLat=15.0% startOff>=15.0% | landed=100% steerFB=0/1000 avgCand=17.7 maxProbDiff=2.60% zMax=2.49 PASS
[N=30] rows=16 cols=38 ballR=3.49 pegR=2.10 sumR=5.59 > sp/4=4.03 | minHits=8 minTurns=3 minLat=15.5% startOff>=15.0% | landed=100% steerFB=27/1000 avgCand=46.9 maxProbDiff=1.70% zMax=2.47 PASS
[N=50] rows=16 cols=50 ballR=2.12 pegR=2.10 sumR=4.22 > sp/4=3.06 | minHits=8 minTurns=4 minLat=15.4% startOff>=15.0% | landed=100% steerFB=77/1000 avgCand=71.0 maxProbDiff=1.08% zMax=2.43 PASS
[N=60] rows=16 cols=55 ballR=1.74 pegR=2.10 sumR=3.84 > sp/4=2.78 | minHits=8 minTurns=3 minLat=15.5% startOff>=15.0% | landed=100% steerFB=89/1000 avgCand=74.9 maxProbDiff=1.40% zMax=2.84 PASS
ALL PLINKO PHYSICS & TRAJECTORY ASSERTIONS PASSED
```

## File Line Counts (`wc -l`)
```text
   52 modes/plinko/index.ts
  116 modes/plinko/plinko-collisions.ts
   94 modes/plinko/plinko-effects.ts
  142 modes/plinko/plinko-pacing.ts
  234 modes/plinko/plinko-path.ts
  181 modes/plinko/plinko-physics.ts
  158 modes/plinko/plinko-playback.ts
  205 modes/plinko/plinko.logic.ts
   81 modes/plinko/plinko.types.ts
  206 modes/plinko/usePlinko.ts
  227 modes/plinko/PlinkoBoard.tsx
   54 modes/plinko/PlinkoDiscChip.tsx
   69 modes/plinko/PlinkoOddsList.tsx
   53 modes/plinko/PlinkoRosterLegend.tsx
  102 modes/plinko/PlinkoSlotsLayer.tsx
  211 modes/plinko/PlinkoView.tsx
   50 modes/plinko/plinko.gallery.tsx
 2235 total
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

✓ Running next.config.ts took 49ms
  Creating an optimized production build ...
✓ Compiled successfully in 1855ms
  Running TypeScript ...
  Finished TypeScript in 4.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 624ms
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
 modes/plinko/PlinkoBoard.tsx      |  35 +++++--
 modes/plinko/plinko-collisions.ts |   5 +-
 modes/plinko/plinko-pacing.ts     |   5 +-
 modes/plinko/plinko-path.ts       | 191 ++++++++++++++++++++++++--------------
 modes/plinko/plinko-physics.ts    |  65 +++++++++----
 modes/plinko/plinko.logic.ts      |  46 +++++++--
 modes/plinko/plinko.types.ts      |   6 +-
 7 files changed, 242 insertions(+), 111 deletions(-)
```
