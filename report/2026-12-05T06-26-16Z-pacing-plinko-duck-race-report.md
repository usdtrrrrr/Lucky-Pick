# Task 3 Report — Adopt Pacing Profiles in `plinko` and `duck-race`

- **Timestamp:** `2026-12-05T06-26-16Z`
- **Scope:** Adopted the shared `lib/pacing/` drama-scaled timelines (`quick`, `dramatic`, `epic`, `reducedMotion`) and `Skip` control in `plinko` and `duck-race` while preserving recorded physics trajectories and winner-first logic.

## Summary of Changes
1. **`modes/plinko/`**:
   - Added `plinko-pacing.ts` (`computePlinkoPlaybackSchedule`, `samplePlinkoPlaybackAtElapsed`) to leave recorded physics trajectories (`plan.frames`) unchanged while scaling playback so the last two peg rows run at `0.35x` relative time-scale followed by a silent `settle-hold` pause matching the `plinko` profile (`4s` / `8s` / `13.6s`).
   - Updated `plinko-playback.ts`, `usePlinko.ts`, and `PlinkoView.tsx` to consume `useDramaLevel`, display settling status during `settle-hold`, and support instant `skipDrop`.
2. **`modes/duck-race/`**:
   - Added `duck-race-pacing.ts` (`computeDuckRacePacingSchedule`, `sampleDuckRaceProgressAtElapsed`) with a `3-2-1-GO` countdown, spaced lead changes across `main-race`, slow-motion final 10% (`DUCK_SLOW_MO_PROGRESS = 0.9`), `~1.5 s` photo-finish freeze with zoom (`photoFinishMs = 1500ms` at Dramatic), and silent `reveal-beat` (`600ms` at Dramatic).
   - Updated `duck-race.logic.ts`, `duck-race-script.ts`, `duck-race-countdown.ts`, `useDuckRace.ts`, `DuckRaceHeader.tsx`, `DuckPhotoFinishBanner.tsx`, `DuckDenseTrack.tsx`, and `DuckRaceView.tsx` to enforce winner-first ordering, render `"GO!"`, zoom on photo finish, and support instant `skipRace`.

## Literal Script Output (`npx tsx scripts/verify-pacing-task3.ts`)
```text
=== Task 3 Verification: Plinko ===
[plinko][quick] total=4000ms | slowZoneY=0.657 | relScale=0.350 | hold=300ms PASS
[plinko][dramatic] total=8000ms | slowZoneY=0.657 | relScale=0.350 | hold=600ms PASS
[plinko][epic] total=13600ms | slowZoneY=0.657 | relScale=0.350 | hold=1020ms PASS

=== Task 3 Verification: Duck Race ===
[duck-race][quick] total=8000ms | countdown=1100ms(3-2-1-GO) | slowMoFinal10%=1250ms | photoFreeze=750ms | leadChanges=4 PASS
[duck-race][dramatic] total=16000ms | countdown=2200ms(3-2-1-GO) | slowMoFinal10%=2500ms | photoFreeze=1500ms | leadChanges=4 PASS
[duck-race][epic] total=27200ms | countdown=3740ms(3-2-1-GO) | slowMoFinal10%=4250ms | photoFreeze=2550ms | leadChanges=4 PASS

[reduced-motion] plinko=0ms | duck-race=0ms PASS
```

## Literal Lint & Build Output
```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 72ms
  Creating an optimized production build ...
✓ Compiled successfully in 5.0s
  Running TypeScript ...
  Finished TypeScript in 6.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 553ms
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

## Literal Line Counts (`wc -l`)
```text
  143 modes/plinko/plinko-pacing.ts
  158 modes/plinko/plinko-playback.ts
  206 modes/plinko/usePlinko.ts
  202 modes/plinko/PlinkoView.tsx
  120 modes/duck-race/duck-race-pacing.ts
  177 modes/duck-race/duck-race.logic.ts
  188 modes/duck-race/duck-race-script.ts
   66 modes/duck-race/duck-race-countdown.ts
  240 modes/duck-race/useDuckRace.ts
   69 modes/duck-race/DuckRaceHeader.tsx
  139 modes/duck-race/DuckPhotoFinishBanner.tsx
  191 modes/duck-race/DuckDenseTrack.tsx
  217 modes/duck-race/DuckRaceView.tsx
  143 scripts/verify-pacing-task3.ts
 2259 total
```

## Literal `git diff --stat`
```text
 modes/duck-race/DuckDenseTrack.tsx        |  17 ++--
 modes/duck-race/DuckPhotoFinishBanner.tsx |   2 +-
 modes/duck-race/DuckRaceHeader.tsx        |  21 +++--
 modes/duck-race/DuckRaceView.tsx          |  24 +++--
 modes/duck-race/duck-race-countdown.ts    |  38 ++++----
 modes/duck-race/duck-race-pacing.ts       | 120 +++++++++++++++++++++++++
 modes/duck-race/duck-race-script.ts       |   6 +-
 modes/duck-race/duck-race.logic.ts        |   4 +-
 modes/duck-race/useDuckRace.ts            | 104 ++++++++++++++--------
 modes/plinko/PlinkoView.tsx               |  36 +++++---
 modes/plinko/plinko-pacing.ts             | 143 ++++++++++++++++++++++++++++++
 modes/plinko/plinko-playback.ts           |  54 +++++------
 modes/plinko/usePlinko.ts                 |  90 +++++++++++++++----
 scripts/verify-pacing-task3.ts            | 143 ++++++++++++++++++++++++++++++
 14 files changed, 665 insertions(+), 137 deletions(-)
```
