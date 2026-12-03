# Auto-Run Token Support Across All Pick Modes Report

## Summary

Added an optional `autoRunToken?: number` prop to `ModeRendererProps` (`modes/mode-module.interface.ts`) and a shared post-mount trigger hook (`modes/useAutoRunTrigger.ts`). Updated `PickWorkspace` so clicking **Pick again** or **Remove and pick again** in the shared result modal increments `autoRunToken` without remounting the active mode stage. Wired `autoRunToken` into all 12 registered pick modes (all 11 original modes plus `digit-roller`), preserving each mode's animation, sound, recording, double-run guard, and minimum-item guard. Zero sibling-mode imports were added and every file under `modes/` remains strictly under 250 lines.

## Verification Script Output

```text
You have Reduced Motion enabled on your device. Animations may not appear as expected.. For more information and steps for solving, visit https://motion.dev/troubleshooting/reduced-motion-disabled
PASS autoRunToken verified across all 12 modes:
  weighted-draw   mount=0 bump1=1 sameToken=1 belowMin=0
  spin-wheel      mount=0 bump1=1 sameToken=1 belowMin=0
  flip-card       mount=0 bump1=1 sameToken=1 belowMin=0
  slot-machine    mount=0 bump1=1 sameToken=1 belowMin=0
  gift-box        mount=0 bump1=1 sameToken=1 belowMin=0
  duck-race       mount=0 bump1=1 sameToken=1 belowMin=0
  plinko          mount=0 bump1=1 sameToken=1 belowMin=0
  hot-potato      mount=0 bump1=1 sameToken=1 belowMin=0
  claw-machine    mount=0 bump1=1 sameToken=1 belowMin=0
  coin-dice       mount=0 bump1=1 sameToken=1 belowMin=0
  team-splitter   mount=0 bump1=1 sameToken=1 belowMin=0
  digit-roller    mount=0 bump1=1 sameToken=1 belowMin=0
```

## Lint Output

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## Build Output

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 73ms
  Creating an optimized production build ...
✓ Compiled successfully in 4.3s
  Running TypeScript ...
  Finished TypeScript in 8.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 454ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

## Line Counts of `modes/`

```text
   235 modes/claw-machine/claw-machine.logic.ts
    29 modes/claw-machine/index.ts
   227 modes/claw-machine/useClawMachine.ts
   233 modes/coin-dice/coin-dice.logic.ts
    34 modes/coin-dice/index.ts
   179 modes/coin-dice/useCoinDice.ts
   193 modes/digit-roller/digit-roller.logic.ts
    30 modes/digit-roller/index.ts
   222 modes/digit-roller/useDigitRoller.ts
   232 modes/duck-race/duck-race-script.ts
   222 modes/duck-race/duck-race.logic.ts
    40 modes/duck-race/index.ts
   238 modes/duck-race/useDuckRace.ts
   155 modes/flip-card/flip-card.logic.ts
    25 modes/flip-card/index.ts
   164 modes/flip-card/useFlipCard.ts
   175 modes/gift-box/gift-box.logic.ts
    26 modes/gift-box/index.ts
   224 modes/gift-box/useGiftBox.ts
   244 modes/hot-potato/hot-potato.logic.ts
    31 modes/hot-potato/index.ts
   168 modes/hot-potato/useHotPotato.ts
    49 modes/plinko/index.ts
    94 modes/plinko/plinko-effects.ts
   159 modes/plinko/plinko-path.ts
   231 modes/plinko/plinko-physics.ts
   240 modes/plinko/plinko.logic.ts
   230 modes/plinko/usePlinko.ts
    30 modes/slot-machine/index.ts
   221 modes/slot-machine/slot-machine.logic.ts
   155 modes/slot-machine/useSlotMachine.ts
    31 modes/spin-wheel/index.ts
   224 modes/spin-wheel/spin-wheel.logic.ts
   128 modes/spin-wheel/useSpinWheel.ts
    36 modes/team-splitter/index.ts
   167 modes/team-splitter/team-splitter.logic.ts
   178 modes/team-splitter/useTeamSplitter.ts
    26 modes/weighted-draw/index.ts
   127 modes/weighted-draw/useWeightedDraw.ts
   109 modes/weighted-draw/weighted-draw.logic.ts
   139 modes/claw-machine/ClawCabinetStage.tsx
   192 modes/claw-machine/ClawMachineView.tsx
    77 modes/claw-machine/ClawOddsList.tsx
    69 modes/coin-dice/Coin3D.tsx
    60 modes/coin-dice/CoinDiceOddsList.tsx
   226 modes/coin-dice/CoinDiceView.tsx
    64 modes/coin-dice/Dice3D.tsx
    82 modes/digit-roller/DigitReelColumn.tsx
    47 modes/digit-roller/DigitRollerGuard.tsx
   240 modes/digit-roller/DigitRollerView.tsx
   139 modes/duck-race/DuckPhotoFinishBanner.tsx
    77 modes/duck-race/DuckRaceOddsList.tsx
   211 modes/duck-race/DuckRaceView.tsx
   122 modes/duck-race/DuckTrackLane.tsx
   132 modes/flip-card/FlipCardTile.tsx
   219 modes/flip-card/FlipCardView.tsx
   142 modes/gift-box/GiftBoxTile.tsx
   240 modes/gift-box/GiftBoxView.tsx
   149 modes/hot-potato/HotPotatoArena.tsx
    77 modes/hot-potato/HotPotatoOddsList.tsx
   181 modes/hot-potato/HotPotatoView.tsx
   174 modes/plinko/PlinkoBoard.tsx
    77 modes/plinko/PlinkoOddsList.tsx
   187 modes/plinko/PlinkoView.tsx
    60 modes/slot-machine/SlotMachineOddsList.tsx
   228 modes/slot-machine/SlotMachineView.tsx
   115 modes/slot-machine/SlotReelColumn.tsx
    72 modes/spin-wheel/SpinWheelSliceList.tsx
   138 modes/spin-wheel/SpinWheelSvg.tsx
   171 modes/spin-wheel/SpinWheelView.tsx
    96 modes/team-splitter/TeamColumnsGrid.tsx
   169 modes/team-splitter/TeamSplitterView.tsx
    58 modes/weighted-draw/WeightedDrawOddsList.tsx
    97 modes/weighted-draw/WeightedDrawResultStage.tsx
   137 modes/weighted-draw/WeightedDrawView.tsx
    55 modes/index.ts
    13 modes/mode-module.interface.ts
    20 modes/registry.ts
    33 modes/useAutoRunTrigger.ts
   183 modes/usePickWorkspaceState.ts
    84 modes/usePresentMode.ts
   119 modes/PickHistoryDrawer.tsx
   149 modes/PickHistoryPanel.tsx
   119 modes/PickStageStates.tsx
   194 modes/PickTopBar.tsx
   234 modes/PickWorkspace.tsx
 11628 total
```
