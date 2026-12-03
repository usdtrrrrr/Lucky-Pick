# Duck Race All-Items & Live Top-5 Leaderboard Report

- **Timestamp (UTC)**: `2026-12-03T12-16-45Z`
- **Scope**: Removed the 12-lane sampling cap in `modes/duck-race/` so every item races, added stage-height thin lanes with small ducks and a live Top-5 leaderboard beside the track for `compact` and `dense` tiers, preserved scripted winner-first logic, overtakes, commentary, and photo finish.

## Summary of Changes

- Removed `MAX_DUCK_LANES` and `sampleDuckRaceLanes` in `modes/duck-race/duck-race.logic.ts`, replacing them with `buildDuckRaceLanes(items)` (one lane per item) and pure `computeDenseDuckLaneLayout(laneCount, stageHeight)` guaranteeing stage-height fit with zero lane overlap.
- Updated `modes/duck-race/duck-race-script.ts`, `modes/duck-race/useDuckRace.ts`, `modes/duck-race/DuckRaceOddsList.tsx`, and `modes/duck-race/index.ts` so every pool item races and shares the full weighted draw.
- Created `modes/duck-race/DuckDenseTrack.tsx` for `compact` and `dense` tiers: renders all lanes sized to fit the measured stage height with a small duck per lane, no names on the lanes, and a live Top-5 leaderboard beside the track plus winner highlight card.
- Updated `modes/duck-race/DuckRaceView.tsx` to use `DuckDenseTrack` for `compact`/`dense` while keeping the `comfortable` layout unchanged.

## Verification Script Output (2–60 Items)

```text
=== Duck Race All-Item Verification (counts 2..60) ===
Checked counts: 2..60 (59 pool sizes, 100% all-item lanes, no 12-lane cap)
Winner finishes first: 59/59 | Min lead changes: 3
Stage fit (h=360,420): 118/118 zero overlap | min laneHeight @ h=360: 5px
Weighted odds (30 items, 20000 draws): w=5 obs=13.74% (exp 13.89%), w=3 obs=8.10% (exp 8.33%), w=1 avg=2.79% (exp 2.78%)
PASS: Duck Race verified for 2..60 items.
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

✓ Running next.config.ts took 61ms
  Creating an optimized production build ...
✓ Compiled successfully in 3.9s
  Running TypeScript ...
  Finished TypeScript in 5.4s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 423ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

Exit code: `0`

## Line Counts (`modes/duck-race/`, all < 250 lines)

```text
  230 modes/duck-race/duck-race-script.ts
  212 modes/duck-race/duck-race.logic.ts
   42 modes/duck-race/index.ts
  247 modes/duck-race/useDuckRace.ts
  207 modes/duck-race/DuckDenseTrack.tsx
  139 modes/duck-race/DuckPhotoFinishBanner.tsx
   72 modes/duck-race/DuckRaceOddsList.tsx
  242 modes/duck-race/DuckRaceView.tsx
  122 modes/duck-race/DuckTrackLane.tsx
 1513 total
```
