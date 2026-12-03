# Duck Race Mode Implementation & Verification Report

Generated: 2026-12-03T06:06:19.683Z

## Summary
Implemented the pluggable `duck-race` mode in `modes/duck-race/` and registered it in `modes/index.ts`:
- `modes/duck-race/duck-race.logic.ts` — crypto weighted draw (`runDuckRace`, min 2 items), weighted 12-lane sampling (`sampleDuckRaceLanes`), and shared race types/constants.
- `modes/duck-race/duck-race-script.ts` — scripted race generator (`createDuckRacePlan`) producing overtake/lead-change keyframes around the pre-drawn weighted winner, live commentary timeline, non-linear final-stretch slow-motion timing curve (`mapElapsedToRaceProgress`), and frame evaluator (`evaluateRaceFrame`).
- `modes/duck-race/useDuckRace.ts` — mode-local hook managing the 3-2-1 countdown, `requestAnimationFrame` race playback, slow-motion final stretch, photo-finish zoom phase, `prefers-reduced-motion` fast path, tick sound triggers, and recording via `onPickComplete` (`PickHistoryRepository`).
- `modes/duck-race/DuckTrackLane.tsx`, `modes/duck-race/DuckPhotoFinishBanner.tsx`, `modes/duck-race/DuckRaceOddsList.tsx`, `modes/duck-race/DuckRaceView.tsx` — Framer Motion pond lanes, live commentary ticker, 3-2-1 countdown overlay, photo-finish zoom card, and odds breakdown.
- `modes/duck-race/index.ts` & `modes/index.ts` — `duckRaceMode` `ModeModule` registration and public exports.

## Sibling-Mode Import Boundary Check
```text
No sibling-mode imports found.
```

## Line Count of Every File in `modes/`
```text
   139 modes/duck-race/DuckPhotoFinishBanner.tsx
   222 modes/duck-race/duck-race.logic.ts
    77 modes/duck-race/DuckRaceOddsList.tsx
   232 modes/duck-race/duck-race-script.ts
   209 modes/duck-race/DuckRaceView.tsx
   122 modes/duck-race/DuckTrackLane.tsx
    40 modes/duck-race/index.ts
   243 modes/duck-race/useDuckRace.ts
   155 modes/flip-card/flip-card.logic.ts
   132 modes/flip-card/FlipCardTile.tsx
   213 modes/flip-card/FlipCardView.tsx
    25 modes/flip-card/index.ts
   137 modes/flip-card/useFlipCard.ts
   173 modes/gift-box/gift-box.logic.ts
   142 modes/gift-box/GiftBoxTile.tsx
   244 modes/gift-box/GiftBoxView.tsx
    26 modes/gift-box/index.ts
   192 modes/gift-box/useGiftBox.ts
   103 modes/index.ts
    12 modes/mode-module.interface.ts
   149 modes/PickHistoryPanel.tsx
   114 modes/PickWorkspaceSidebar.tsx
   168 modes/PickWorkspace.tsx
    20 modes/registry.ts
    30 modes/slot-machine/index.ts
   221 modes/slot-machine/slot-machine.logic.ts
    60 modes/slot-machine/SlotMachineOddsList.tsx
   226 modes/slot-machine/SlotMachineView.tsx
   115 modes/slot-machine/SlotReelColumn.tsx
   151 modes/slot-machine/useSlotMachine.ts
    31 modes/spin-wheel/index.ts
   224 modes/spin-wheel/spin-wheel.logic.ts
    72 modes/spin-wheel/SpinWheelSliceList.tsx
   138 modes/spin-wheel/SpinWheelSvg.tsx
   232 modes/spin-wheel/SpinWheelView.tsx
    93 modes/usePickWorkspaceState.ts
    26 modes/weighted-draw/index.ts
   123 modes/weighted-draw/useWeightedDraw.ts
   109 modes/weighted-draw/weighted-draw.logic.ts
    58 modes/weighted-draw/WeightedDrawOddsList.tsx
    97 modes/weighted-draw/WeightedDrawResultStage.tsx
   135 modes/weighted-draw/WeightedDrawView.tsx
  5430 total
```

## Literal Verification Script Output (Weighted Odds, Winner First & Lead Changes)
```text
[PASS] Registry includes modes: weighted-draw, spin-wheel, flip-card, slot-machine, gift-box, duck-race
[PASS] Guard rejected < 2 items for duck-race.
Weighted draw distribution across 20000 crypto draws:
  - Mallard Ace (w=5): observed=50.02% expected=50.00% diff=0.01%
  - Golden Drake (w=3): observed=30.04% expected=30.00% diff=0.05%
  - Teal Runner (w=1.5): observed=15.20% expected=15.00% diff=0.20%
  - Puddle Rookie (w=0.5): observed=4.74% expected=5.00% diff=0.26%
[PASS] All weighted odds converged within 1.5% of expected probabilities.
[PASS] 18-item weighted lane sampling capped at 12 lanes (heavy w=12 in 400/400 vs light w=1 in 216/400).
[PASS] Verified 300 scripted races across 2, 4, and 18-item pools: winner finished 1st in 100% of runs, monotonic progression held, lead changes=3..4 avg.
[PASS] Persisted duck-race pick pick_mx75ijc5_tpwv0fxc (Teal Runner) survived adapter reload.
```

## Literal `npm run lint` Output
```text

> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## Literal `npm run build` Output
```text

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 97ms

  Creating an optimized production build ...
✓ Compiled successfully in 2.5s
  Running TypeScript ...
  Finished TypeScript in 4.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 406ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick


○  (Static)  prerendered as static content
```
