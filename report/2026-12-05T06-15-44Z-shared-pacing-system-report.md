# Shared Pacing System Report

**Generated (UTC):** `2026-12-05T06-15-44Z`

## Summary of Changes
- Created `lib/pacing/` with `DramaLevel` (`quick` x0.5, `dramatic` x1.0, `epic` x1.7), ordered phase profiles for all 12 pick modes matching exact Dramatic totals, pure timeline resolution (`resolveModePacingTimeline`, `getPhaseAtElapsed`, reduced-motion 0 ms collapse), `easeCrawl` deceleration curve, and persisted localStorage drama store (`drama-session.ts`).
- Added `hooks/useDramaLevel.ts` and `components/pick/DramaSelector.tsx` rendered inside `PickTopBar` and `PresentModeToolbar`.
- Extended `components/pick/TopBarActionPortal.tsx` and added `modes/usePacingSkip.ts` + `StageSkipButton` so active runs register a `Skip` action reachable by `Space`, `Enter`, or tap.

---

## 1. Literal `verify-pacing-profiles.ts` Script Output

```text
=== MODE PACING PROFILES & DRAMA TOTALS ===

[spin-wheel] target=10000ms
  phases: wind-up(450ms,easeInOut) -> fast-spin(2600ms,easeOut,cue:riser) -> slowdown(4150ms,crawl,cue:tick) -> last-slice-crawl(2200ms,crawl,cue:tick) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 5000ms (target 5000ms, diff 0.00%)
  dramatic (x1): 10000ms (target 10000ms, diff 0.00%)
  epic     (x1.7): 17000ms (target 17000ms, diff 0.00%)
  reduced : 0ms (collapsed)

[slot-machine] target=9000ms
  phases: lever-pull(400ms,easeOut) -> reel-1-stop(1600ms,easeOut,cue:tick) -> reel-2-stop(1800ms,easeOut,cue:tick) -> reel-3-crawl(4600ms,crawl,cue:riser) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 4500ms (target 4500ms, diff 0.00%)
  dramatic (x1): 9000ms (target 9000ms, diff 0.00%)
  epic     (x1.7): 15300ms (target 15300ms, diff 0.00%)
  reduced : 0ms (collapsed)

[plinko] target=8000ms
  phases: drop-normal(4800ms,linear,cue:tick) -> final-rows-slowmo(2600ms,crawl,cue:riser) -> settle-hold(600ms,hold,cue:silence)
  quick    (x0.5): 4000ms (target 4000ms, diff 0.00%)
  dramatic (x1): 8000ms (target 8000ms, diff 0.00%)
  epic     (x1.7): 13600ms (target 13600ms, diff 0.00%)
  reduced : 0ms (collapsed)

[duck-race] target=16000ms
  phases: countdown(2200ms,linear,cue:tick) -> main-race(9200ms,easeInOut,cue:riser) -> final-stretch-slowmo(2500ms,crawl,cue:drumroll) -> photo-finish-freeze(1500ms,hold,cue:tick) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 8000ms (target 8000ms, diff 0.00%)
  dramatic (x1): 16000ms (target 16000ms, diff 0.00%)
  epic     (x1.7): 27200ms (target 27200ms, diff 0.00%)
  reduced : 0ms (collapsed)

[hot-potato] target=12000ms
  phases: opening-passes(2400ms,easeIn,cue:tick) -> frenzy-passes(5200ms,linear,cue:riser) -> final-three-passes(3800ms,crawl,cue:drumroll) -> explosion-beat(600ms,hold,cue:silence)
  quick    (x0.5): 6000ms (target 6000ms, diff 0.00%)
  dramatic (x1): 12000ms (target 12000ms, diff 0.00%)
  epic     (x1.7): 20400ms (target 20400ms, diff 0.00%)
  reduced : 0ms (collapsed)

[claw-machine] target=11000ms
  phases: slow-drift(1800ms,easeInOut) -> hover-aim(1000ms,hold) -> descent(1400ms,easeIn,cue:tick) -> grip-hold(1000ms,hold,cue:tick) -> lift-and-slip(3100ms,crawl,cue:riser) -> carry(1400ms,easeInOut,cue:drumroll) -> release(700ms,easeOut,cue:tick) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 5500ms (target 5500ms, diff 0.00%)
  dramatic (x1): 11000ms (target 11000ms, diff 0.00%)
  epic     (x1.7): 18700ms (target 18700ms, diff 0.00%)
  reduced : 0ms (collapsed)

[flip-card] target=5000ms
  phases: slow-lift(1400ms,easeInOut,cue:tick) -> edge-pause(1500ms,hold,cue:riser) -> turn-reveal(1500ms,crawl,cue:drumroll) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 2500ms (target 2500ms, diff 0.00%)
  dramatic (x1): 5000ms (target 5000ms, diff 0.00%)
  epic     (x1.7): 8500ms (target 8500ms, diff 0.00%)
  reduced : 0ms (collapsed)

[gift-box] target=6000ms
  phases: build-shake(1600ms,easeIn,cue:tick) -> pre-pop-pause(900ms,hold) -> lid-pop-rays(1500ms,easeOut,cue:riser) -> prize-rise(1400ms,crawl,cue:drumroll) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 3000ms (target 3000ms, diff 0.00%)
  dramatic (x1): 6000ms (target 6000ms, diff 0.00%)
  epic     (x1.7): 10200ms (target 10200ms, diff 0.00%)
  reduced : 0ms (collapsed)

[weighted-draw] target=9000ms
  phases: tumble(4100ms,easeInOut,cue:tick) -> tube-rise(3500ms,crawl,cue:riser) -> pre-flip-beat(600ms,hold,cue:silence) -> nameplate-flip(800ms,springPop,cue:win)
  quick    (x0.5): 4500ms (target 4500ms, diff 0.00%)
  dramatic (x1): 9000ms (target 9000ms, diff 0.00%)
  epic     (x1.7): 15300ms (target 15300ms, diff 0.00%)
  reduced : 0ms (collapsed)

[coin-dice] target=6000ms
  phases: toss(1800ms,easeOut,cue:riser) -> bounces(1400ms,easeInOut,cue:tick) -> final-wobble(2200ms,crawl,cue:drumroll) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 3000ms (target 3000ms, diff 0.00%)
  dramatic (x1): 6000ms (target 6000ms, diff 0.00%)
  epic     (x1.7): 10200ms (target 10200ms, diff 0.00%)
  reduced : 0ms (collapsed)

[digit-roller] target=9000ms
  phases: board-spinup(700ms,easeIn,cue:tick) -> leading-digits-lock(3900ms,easeOut,cue:tick) -> final-digit-crawl(3800ms,crawl,cue:riser) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 4500ms (target 4500ms, diff 0.00%)
  dramatic (x1): 9000ms (target 9000ms, diff 0.00%)
  epic     (x1.7): 15300ms (target 15300ms, diff 0.00%)
  reduced : 0ms (collapsed)

[team-splitter] target=12000ms
  phases: deal-opening(3200ms,easeOut,cue:tick) -> deal-bursts(4200ms,linear,cue:riser) -> last-card-pause(2500ms,hold,cue:drumroll) -> final-cards-deal(1500ms,easeOut,cue:tick) -> reveal-beat(600ms,hold,cue:silence)
  quick    (x0.5): 6000ms (target 6000ms, diff 0.00%)
  dramatic (x1): 12000ms (target 12000ms, diff 0.00%)
  epic     (x1.7): 20400ms (target 20400ms, diff 0.00%)
  reduced : 0ms (collapsed)

=== EASING VERIFICATION ===
easeCrawl(0)=0, easeCrawl(0.6)=0.9838, easeCrawl(1)=1, tail40%=1.62% (<= 15% PASS)

ALL 12 PROFILES VERIFIED WITHIN 15% TOLERANCE.
```

---

## 2. Literal `npm run lint` Output

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

---

## 3. Literal `npm run build` Output

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 4.3s
  Running TypeScript ...
  Finished TypeScript in 6.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 619ms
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

## 4. Literal `git diff --stat` Output

```text
(Baseline repository was re-initialized in this container session; Task 1 baseline commit stats via `git show --stat`:)
 306 files changed, 36616 insertions(+)
```

---

## 5. Literal Line Counts (`wc -l`)

```text
   50 lib/pacing/drama-session.ts
   46 lib/pacing/index.ts
   67 lib/pacing/pacing-easing.ts
  146 lib/pacing/pacing-profiles.ts
  162 lib/pacing/pacing.logic.ts
   60 lib/pacing/pacing.types.ts
   37 hooks/useDramaLevel.ts
   24 hooks/index.ts
   50 components/pick/DramaSelector.tsx
   99 components/pick/TopBarActionPortal.tsx
   22 components/index.ts
   66 modes/usePacingSkip.ts
  106 modes/useFocusMode.ts
  221 modes/PickTopBar.tsx
  131 modes/PickStageStates.tsx
  251 modes/PickWorkspace.tsx
   95 scripts/verify-pacing-profiles.ts
 1633 total
```
