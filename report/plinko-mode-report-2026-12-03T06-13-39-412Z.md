# Plinko Implementation & Verification Report

Generated: 2026-12-03T06:13:39.412Z

## Summary
- Implemented `modes/plinko/` (`plinko.logic.ts`, `plinko-path.ts`, `usePlinko.ts`, `PlinkoBoard.tsx`, `PlinkoOddsList.tsx`, `PlinkoView.tsx`, `index.ts`) and registered `plinkoMode` in `modes/index.ts`.
- Supports 2–12 weighted-sampled bottom slots with slot widths proportional to weight, pre-drawn weighted crypto winner, scripted peg bounces with near-miss deflection and slow final bounce, Drop ball control, `useCelebration` tick & win, `prefers-reduced-motion`, and `PickHistoryRepository` persistence.

## Sibling-Mode Import Boundary Check
```text
No sibling-mode imports found.
```

## Line Count of Every File in `modes/`
```text
   139 modes/claw-machine/ClawCabinetStage.tsx
   235 modes/claw-machine/claw-machine.logic.ts
   190 modes/claw-machine/ClawMachineView.tsx
    77 modes/claw-machine/ClawOddsList.tsx
    29 modes/claw-machine/index.ts
   223 modes/claw-machine/useClawMachine.ts
    69 modes/coin-dice/Coin3D.tsx
   233 modes/coin-dice/coin-dice.logic.ts
    60 modes/coin-dice/CoinDiceOddsList.tsx
   224 modes/coin-dice/CoinDiceView.tsx
    64 modes/coin-dice/Dice3D.tsx
    34 modes/coin-dice/index.ts
   175 modes/coin-dice/useCoinDice.ts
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
   149 modes/hot-potato/HotPotatoArena.tsx
   244 modes/hot-potato/hot-potato.logic.ts
    77 modes/hot-potato/HotPotatoOddsList.tsx
   179 modes/hot-potato/HotPotatoView.tsx
    31 modes/hot-potato/index.ts
   164 modes/hot-potato/useHotPotato.ts
    52 modes/index.ts
    12 modes/mode-module.interface.ts
   149 modes/PickHistoryPanel.tsx
   114 modes/PickWorkspaceSidebar.tsx
   168 modes/PickWorkspace.tsx
    37 modes/plinko/index.ts
   121 modes/plinko/PlinkoBoard.tsx
   231 modes/plinko/plinko.logic.ts
    77 modes/plinko/PlinkoOddsList.tsx
   155 modes/plinko/plinko-path.ts
   181 modes/plinko/PlinkoView.tsx
   176 modes/plinko/usePlinko.ts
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
    36 modes/team-splitter/index.ts
    96 modes/team-splitter/TeamColumnsGrid.tsx
   167 modes/team-splitter/team-splitter.logic.ts
   167 modes/team-splitter/TeamSplitterView.tsx
   174 modes/team-splitter/useTeamSplitter.ts
    93 modes/usePickWorkspaceState.ts
    26 modes/weighted-draw/index.ts
   123 modes/weighted-draw/useWeightedDraw.ts
   109 modes/weighted-draw/weighted-draw.logic.ts
    58 modes/weighted-draw/WeightedDrawOddsList.tsx
    97 modes/weighted-draw/WeightedDrawResultStage.tsx
   135 modes/weighted-draw/WeightedDrawView.tsx
  9593 total
```

## Literal Verification Script Output
```text
[PASS] Registry includes modes: weighted-draw, spin-wheel, flip-card, slot-machine, gift-box, duck-race, plinko, hot-potato, claw-machine, coin-dice, team-splitter
[PASS] Guard rejected < 2 items for plinko.
Weighted draw distribution across 20000 crypto draws:
  - Alpha (w=5): observed=50.59% expected=50.00% diff=0.59%
  - Beta (w=3): observed=29.50% expected=30.00% diff=0.50%
  - Gamma (w=1.5): observed=15.03% expected=15.00% diff=0.03%
  - Delta (w=0.5): observed=4.88% expected=5.00% diff=0.12%
[PASS] All weighted odds converged within 1.5% of expected probabilities.
[PASS] Verified 300 scripted Plinko drops: 100% landed inside drawn slot with slow final bounce.
[PASS] Persisted plinko pick pick_mx75rkaa_5v4qc7l6 survived adapter reload.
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
✓ Running next.config.ts took 72ms

  Creating an optimized production build ...
✓ Compiled successfully in 3.6s
  Running TypeScript ...
  Finished TypeScript in 8.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 407ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick


○  (Static)  prerendered as static content
```
