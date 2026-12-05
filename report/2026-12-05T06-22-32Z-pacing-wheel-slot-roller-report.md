# Task 2 Report — Adopt Pacing Profiles in `spin-wheel`, `slot-machine`, and `digit-roller`

- **Timestamp:** `2026-12-05T06-22-32Z`
- **Scope:** Adopted the shared `lib/pacing/` drama-scaled profiles (`quick`, `dramatic`, `epic`, plus `reducedMotion`) and `Skip` action in `spin-wheel`, `slot-machine`, and `digit-roller`, preserving winner-first selection logic.

## Summary of Changes
1. **`modes/spin-wheel/`**:
   - Added `spin-wheel-pacing.ts` (`sampleWheelRotationAtElapsed`) implementing wind-up pullback, fast spin to 74% angle, exponential `easeCrawl` deceleration to 97.5%, `last-slice-crawl` with flapper tick-over, and silent `reveal-beat`.
   - Updated `useSpinWheel.ts` and `SpinWheelView.tsx` to drive rotation via resolved timelines, respect `MIN_TICK_INTERVAL_MS`, and expose `skipSpin`.
2. **`modes/slot-machine/`**:
   - Added `slot-machine-pacing.ts` (`computeSlotPacingSchedule`, `ensureNearMissBeforeWinner`) for sequential stops (`lever-pull` -> `reel-1-stop` -> `reel-2-stop` -> `reel-3-crawl` -> `reveal-beat` silent pause).
   - Updated `slot-machine.logic.ts`, `useSlotMachine.ts`, `SlotReelColumn.tsx`, `SlotCabinetFrame.tsx`, and `SlotMachineView.tsx` with Reel 3 crawl easing, two-match tease state, near-miss neighbor before winner, silent beat hold, and instant `skipSpin`.
3. **`modes/digit-roller/`**:
   - Added `digit-roller-pacing.ts` (`computeDigitLockSchedule`, `computeSlotFlapStepTimesMs`) for left-to-right digit locking and widening crawl intervals across neighbor digits on the final slot.
   - Updated `digit-roller.logic.ts`, `digit-roller-timeline.ts`, `DigitReelColumn.tsx`, `SplitFlapBoard.tsx`, `DigitRollerControlsBar.tsx`, `DigitRollerView.tsx`, and `useDigitRoller.ts` with drama scaling, silent `reveal-beat`, and `skipRoll`.

## Literal Script Output (`npx tsx scripts/verify-pacing-task2.ts`)
```text
=== Task 2 Verification: Spin Wheel ===
[spin-wheel][quick] total=5000ms | covered@60%=97.41% | tail40%=2.59% <= 15% PASS
[spin-wheel][dramatic] total=10000ms | covered@60%=97.41% | tail40%=2.59% <= 15% PASS
[spin-wheel][epic] total=17000ms | covered@60%=97.41% | tail40%=2.59% <= 15% PASS

=== Task 2 Verification: Slot Machine ===
[slot-machine][quick] total=4500ms | stops=[1000, 1900, 4200] | nearMiss=Alpha -> winner=Gamma PASS
[slot-machine][dramatic] total=9000ms | stops=[2000, 3800, 8400] | nearMiss=Alpha -> winner=Gamma PASS
[slot-machine][epic] total=15300ms | stops=[3400, 6460, 14280] | nearMiss=Alpha -> winner=Gamma PASS

=== Task 2 Verification: Digit Roller (1–4 digits) ===
[digit-roller][1d][dramatic] total=9000ms | locks=[8400] | lastFlapGaps: mid=162ms -> tail=1597ms PASS
[digit-roller][2d][dramatic] total=9000ms | locks=[4600, 8400] | lastFlapGaps: mid=164ms -> tail=1108ms PASS
[digit-roller][3d][dramatic] total=9000ms | locks=[2650, 4600, 8400] | lastFlapGaps: mid=256ms -> tail=1108ms PASS
[digit-roller][4d][quick] total=4500ms | locks=[1000, 1650, 2300, 4200] | lastFlapGaps: mid=82ms -> tail=550ms PASS
[digit-roller][4d][dramatic] total=9000ms | locks=[2000, 3300, 4600, 8400] | lastFlapGaps: mid=164ms -> tail=1108ms PASS
[digit-roller][4d][epic] total=15300ms | locks=[3400, 5610, 7820, 14280] | lastFlapGaps: mid=279ms -> tail=1888ms PASS

[reduced-motion] wheel=0ms | slot=0ms | digit=0ms PASS
```

## Literal Lint & Build Output
```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 124ms
  Creating an optimized production build ...
✓ Compiled successfully in 9.1s
  Running TypeScript ...
  Finished TypeScript in 6.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 678ms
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
   111 modes/spin-wheel/spin-wheel-pacing.ts
   196 modes/spin-wheel/useSpinWheel.ts
   209 modes/spin-wheel/SpinWheelView.tsx
    87 modes/slot-machine/slot-machine-pacing.ts
   239 modes/slot-machine/slot-machine.logic.ts
   201 modes/slot-machine/useSlotMachine.ts
   154 modes/slot-machine/SlotReelColumn.tsx
   196 modes/slot-machine/SlotCabinetFrame.tsx
   216 modes/slot-machine/SlotMachineView.tsx
   121 modes/digit-roller/digit-roller-pacing.ts
   201 modes/digit-roller/digit-roller.logic.ts
    98 modes/digit-roller/digit-roller-timeline.ts
   208 modes/digit-roller/DigitReelColumn.tsx
   187 modes/digit-roller/SplitFlapBoard.tsx
    96 modes/digit-roller/DigitRollerControlsBar.tsx
   185 modes/digit-roller/DigitRollerView.tsx
   240 modes/digit-roller/useDigitRoller.ts
   187 scripts/verify-pacing-task2.ts
  3132 total
```

## Literal `git diff --stat`
```text
 modes/digit-roller/DigitReelColumn.tsx        |  44 +++---
 modes/digit-roller/DigitRollerControlsBar.tsx |   8 +-
 modes/digit-roller/DigitRollerView.tsx        |  17 ++-
 modes/digit-roller/SplitFlapBoard.tsx         |   9 +-
 modes/digit-roller/digit-roller-pacing.ts     | 121 +++++++++++++++++
 modes/digit-roller/digit-roller-timeline.ts   |  30 ++++-
 modes/digit-roller/digit-roller.logic.ts      |  42 +++---
 modes/digit-roller/useDigitRoller.ts          |  64 +++++++--
 modes/slot-machine/SlotCabinetFrame.tsx       |  11 +-
 modes/slot-machine/SlotMachineView.tsx        |  59 +++++---
 modes/slot-machine/SlotReelColumn.tsx         |  34 +++--
 modes/slot-machine/slot-machine-pacing.ts     |  87 ++++++++++++
 modes/slot-machine/slot-machine.logic.ts      |  34 +++--
 modes/slot-machine/useSlotMachine.ts          | 184 +++++++++++++++----------
 modes/spin-wheel/SpinWheelView.tsx            |   3 +
 modes/spin-wheel/spin-wheel-pacing.ts         | 111 +++++++++++++++
 modes/spin-wheel/useSpinWheel.ts              | 148 +++++++++++++-------
 scripts/verify-pacing-task2.ts                | 187 ++++++++++++++++++++++++++
 18 files changed, 968 insertions(+), 225 deletions(-)
```
