# Report: Duck Race Open Pond Camera View & Audio/Visual Polish
**Timestamp**: 2026-12-05T14-44-16Z

## 1. Overview & Architectural Changes
- **Unified Open Pond View (`modes/duck-race/DuckOpenPond.tsx`, `modes/duck-race/duck-open-pond.logic.ts`)**: Replaced lane lists and twin ponds across all pool sizes with an open-pond camera viewport (`OPEN_POND_WORLD_SPAN = 2.05` world units), dynamic duck sizing (`76x58px` down to `44x34px`), greedy non-overlapping name tags (guaranteeing the leader tag is always placed), and a static `[0, 1]` span under reduced motion.
- **Pond Backdrop, Minimap & Leaderboard (`DuckOpenPondBackdrop.tsx`, `DuckOpenPondMinimap.tsx`, `DuckLeaderboardSidebar.tsx`)**: Added grass banks, animated wave bands, course markers (`START`, `25%`, `50%`, `75%`, checkered `FINISH`), live race clock, slow-mo photo-finish `1.1x` zoom, bottom full-course minimap, and a Top-5 live leaderboard sidebar when `lanes.length > 6`.
- **2D Script & Duck Illustration Polish (`duck-race-script.ts`, `duck-race.logic.ts`, `DuckIllustration.tsx`, `useDuckRace.ts`)**: Integrated `generateDuckRaceRoutes` from `@/lib/pick`, interpolating 2D `(progress, yFrac, speed)`, close-pass `bumpingByItemId` overlap wiggle, speed-driven wing flap rate, forward body tilt, wake ripples, surge splashes, and race number badges.
- **Web Audio Duck Quack & Water Splash Cues (`lib/effects/pacing-synth-cues.ts`, `lib/effects/pacing-audio.ts`, `lib/effects/index.ts`, `hooks/useCelebration.ts`)**: Synthesized mute-safe `playDuckQuackCue` and `playWaterSplashCue` wired into `useCelebration` and throttled race events.

---

## 2. Verification Script Outputs

### `npx tsx scripts/verify-duck-open-pond.ts`
```
=== STARTING OPEN POND DUCK RACE VERIFICATION ===
✓ N =  2: duck=76x58px, camera tracks lead pack, zero tag collisions, leader always labeled.
✓ N = 12: duck=62x48px, camera tracks lead pack, zero tag collisions, leader always labeled.
✓ N = 30: duck=52x40px, camera tracks lead pack, zero tag collisions, leader always labeled.
✓ N = 50: duck=44x34px, camera tracks lead pack, zero tag collisions, leader always labeled.
✓ N = 60: duck=44x34px, camera tracks lead pack, zero tag collisions, leader always labeled.
✓ Reduced motion camera locks to full [0, 1] pond span statically.
✓ Synthesized water splash & duck quack cues exported and mute-safe.
Checking source line counts:
  modes/duck-race/DuckAccessories.tsx         : 91 lines
  modes/duck-race/DuckBodyPattern.tsx         : 60 lines
  modes/duck-race/DuckDenseTrack.tsx          : 192 lines
  modes/duck-race/DuckIllustration.tsx        : 243 lines
  modes/duck-race/DuckLeaderboardSidebar.tsx  : 95 lines
  modes/duck-race/DuckOpenPond.tsx            : 230 lines
  modes/duck-race/DuckOpenPondBackdrop.tsx    : 122 lines
  modes/duck-race/DuckOpenPondMinimap.tsx     : 86 lines
  modes/duck-race/DuckPhotoFinishBanner.tsx   : 140 lines
  modes/duck-race/DuckPondColumn.tsx          : 105 lines
  modes/duck-race/DuckRaceHeader.tsx          : 70 lines
  modes/duck-race/DuckRaceOddsList.tsx        : 65 lines
  modes/duck-race/DuckRaceView.tsx            : 166 lines
  modes/duck-race/DuckTopThreePodium.tsx      : 56 lines
  modes/duck-race/DuckTrackLane.tsx           : 145 lines
  modes/duck-race/duck-open-pond.logic.ts     : 201 lines
  modes/duck-race/duck-pond-layout.ts         : 127 lines
  modes/duck-race/duck-race-commentary.ts     : 49 lines
  modes/duck-race/duck-race-countdown.ts      : 89 lines
  modes/duck-race/duck-race-pacing.ts         : 121 lines
  modes/duck-race/duck-race-script.ts         : 180 lines
  modes/duck-race/duck-race.gallery.tsx       : 25 lines
  modes/duck-race/duck-race.logic.ts          : 183 lines
  modes/duck-race/index.ts                    : 43 lines
  modes/duck-race/useDuckRace.ts              : 247 lines
=== ALL OPEN POND & POLISH VERIFICATIONS PASSED ===
```

### `npx tsx scripts/verify-pacing-task3.ts`
```
=== Task 3 Verification: Plinko ===
[plinko][quick] total=4000ms | slowZoneY=0.720 | relScale=0.350 | hold=300ms PASS
[plinko][dramatic] total=8000ms | slowZoneY=0.720 | relScale=0.350 | hold=600ms PASS
[plinko][epic] total=13600ms | slowZoneY=0.720 | relScale=0.350 | hold=1020ms PASS

=== Task 3 Verification: Duck Race ===
[duck-race][quick] total=8000ms | countdown=1100ms(3-2-1-GO) | slowMoFinal10%=1250ms | photoFreeze=750ms | leadChanges=7 PASS
[duck-race][dramatic] total=16000ms | countdown=2200ms(3-2-1-GO) | slowMoFinal10%=2500ms | photoFreeze=1500ms | leadChanges=7 PASS
[duck-race][epic] total=27200ms | countdown=3740ms(3-2-1-GO) | slowMoFinal10%=4250ms | photoFreeze=2550ms | leadChanges=7 PASS
[reduced-motion] plinko=0ms | duck-race=0ms PASS
```

---

## 3. Lint Output (`npm run lint`)
```
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```
(Exit code 0, 0 errors, 0 warnings)

---

## 4. Build Output (`npm run build`)
```
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 57ms
  Creating an optimized production build ...
✓ Compiled successfully in 3.0s
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 595ms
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

---

## 5. Git Diff Stat (`git diff --stat`)
```
 hooks/useCelebration.ts                |  16 +++
 lib/effects/index.ts                   |   2 +
 lib/effects/pacing-audio.ts            |   9 +-
 lib/effects/pacing-synth-cues.ts       |  72 ++++++++++++++
 modes/duck-race/DuckIllustration.tsx   |  77 ++++++++++++--
 modes/duck-race/DuckRaceView.tsx       | 147 ++++++++-------------------
 modes/duck-race/duck-race-countdown.ts |  22 ++++
 modes/duck-race/duck-race-script.ts    | 177 ++++++++++++++++-----------------
 modes/duck-race/duck-race.logic.ts     |   5 +
 modes/duck-race/useDuckRace.ts         |  84 ++++++++--------
 10 files changed, 363 insertions(+), 248 deletions(-)
```

---

## 6. Line Counts (`wc -l`)
```
   190 hooks/useCelebration.ts
    37 lib/effects/index.ts
   131 lib/effects/pacing-audio.ts
   243 lib/effects/pacing-synth-cues.ts
   200 modes/duck-race/duck-open-pond.logic.ts
   126 modes/duck-race/duck-pond-layout.ts
    48 modes/duck-race/duck-race-commentary.ts
    88 modes/duck-race/duck-race-countdown.ts
   120 modes/duck-race/duck-race-pacing.ts
   179 modes/duck-race/duck-race-script.ts
   182 modes/duck-race/duck-race.logic.ts
    42 modes/duck-race/index.ts
   246 modes/duck-race/useDuckRace.ts
    90 modes/duck-race/DuckAccessories.tsx
    59 modes/duck-race/DuckBodyPattern.tsx
   191 modes/duck-race/DuckDenseTrack.tsx
   242 modes/duck-race/DuckIllustration.tsx
    94 modes/duck-race/DuckLeaderboardSidebar.tsx
   229 modes/duck-race/DuckOpenPond.tsx
   121 modes/duck-race/DuckOpenPondBackdrop.tsx
    85 modes/duck-race/DuckOpenPondMinimap.tsx
   139 modes/duck-race/DuckPhotoFinishBanner.tsx
   104 modes/duck-race/DuckPondColumn.tsx
    69 modes/duck-race/DuckRaceHeader.tsx
    64 modes/duck-race/DuckRaceOddsList.tsx
   165 modes/duck-race/DuckRaceView.tsx
    55 modes/duck-race/DuckTopThreePodium.tsx
   144 modes/duck-race/DuckTrackLane.tsx
    24 modes/duck-race/duck-race.gallery.tsx
   135 scripts/verify-duck-open-pond.ts
  3842 total
```
All source files are strictly `< 250` lines.
