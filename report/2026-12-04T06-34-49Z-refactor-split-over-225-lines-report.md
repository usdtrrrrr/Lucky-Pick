# Refactor Report: Split Source Files Over 225 Lines

**Timestamp:** `2026-12-04T06:34:49Z`

## Summary

Split every `.ts` / `.tsx` / `.js` / `.mjs` source file over **225 lines** into cohesive modules (pure logic, hooks, types, and UI subcomponents) while preserving all behavior, public exports, and import paths via re-exports and index barrels, with zero sibling-mode imports.

A final scan across the entire source tree confirms **0 source files exceed 225 lines**.

---

## Before `wc -l` List (Files Over 225 Lines)

```text
  244 components/lists/ListDetailPanel.tsx
  238 components/lists/ListSidebar.tsx
  283 components/lists/NewRangeForm.tsx
  274 components/lists/RangeDetailEditor.tsx
  240 components/pick/PickResultModal.tsx
  280 hooks/usePools.ts
  237 lib/lists/range-pool.ts
  246 lib/pick/tile-grid-layout.ts
  260 lib/repositories/json-pool.repository.ts
  236 modes/ModePickerPopover.tsx
  234 modes/PickWorkspace.tsx
  234 modes/claw-machine/useClawMachine.ts
  233 modes/coin-dice/coin-dice.logic.ts
  235 modes/coin-dice/CoinDiceView.tsx
  227 modes/digit-roller/useDigitRoller.ts
  241 modes/duck-race/DuckIllustration.tsx
  230 modes/duck-race/duck-race-script.ts
  248 modes/duck-race/DuckRaceView.tsx
  247 modes/duck-race/useDuckRace.ts
  233 modes/gift-box/GiftBoxView.tsx
  231 modes/plinko/plinko.logic.ts
  242 modes/plinko/plinko-physics.ts
  232 modes/plinko/usePlinko.ts
  231 modes/spin-wheel/spin-wheel.logic.ts
  232 modes/spin-wheel/SpinWheelSvg.tsx
  239 modes/weighted-draw/LotteryBlowerStage.tsx
```

*(Note: `modes/PickWorkspace.tsx` was `238` lines prior to the `/pick` drawer/history swap and `234` lines entering this refactor split.)*

---

## After `wc -l` List (All Changed & Extracted Files)

```text
    77 components/lists/ListAddItemForm.tsx
   204 components/lists/ListDetailPanel.tsx
   183 components/lists/ListSidebar.tsx
    92 components/lists/NewListForm.tsx
   146 components/lists/NewRangeForm.tsx
   146 components/lists/RangeDetailEditor.tsx
    85 components/lists/RangeParametersFields.tsx
   198 components/pick/PickResultModal.tsx
    91 components/pick/PickResultModalActions.tsx
    55 hooks/usePoolItemActions.ts
   113 hooks/usePoolRangeActions.ts
   153 hooks/usePools.ts
   171 lib/lists/range-pool-preview.ts
   166 lib/lists/range-pool.ts
    96 lib/pick/tile-grid-geometry.ts
   163 lib/pick/tile-grid-layout.ts
    70 lib/repositories/json-pool-validation.ts
   194 lib/repositories/json-pool.repository.ts
   199 modes/ModePickerPopover.tsx
   194 modes/PickWorkspace.tsx
   107 modes/claw-machine/claw-timeline.ts
   163 modes/claw-machine/useClawMachine.ts
   121 modes/coin-dice/CoinDiceStatusReadout.tsx
   162 modes/coin-dice/CoinDiceView.tsx
    86 modes/coin-dice/coin-dice-faces.ts
   151 modes/coin-dice/coin-dice.logic.ts
    80 modes/digit-roller/digit-roller-timeline.ts
   204 modes/digit-roller/useDigitRoller.ts
    59 modes/duck-race/DuckBodyPattern.tsx
   187 modes/duck-race/DuckIllustration.tsx
    84 modes/duck-race/DuckRaceHeader.tsx
   212 modes/duck-race/DuckRaceView.tsx
    48 modes/duck-race/duck-race-commentary.ts
    64 modes/duck-race/duck-race-countdown.ts
   188 modes/duck-race/duck-race-script.ts
   214 modes/duck-race/useDuckRace.ts
   145 modes/gift-box/GiftBoxComfortableStage.tsx
   148 modes/gift-box/GiftBoxView.tsx
    38 modes/mode-popover-layout.ts
   113 modes/plinko/plinko-collisions.ts
   148 modes/plinko/plinko-physics.ts
   156 modes/plinko/plinko-playback.ts
   179 modes/plinko/plinko.logic.ts
    77 modes/plinko/plinko.types.ts
   152 modes/plinko/usePlinko.ts
    56 modes/spin-wheel/SpinWheelOuterRim.tsx
   191 modes/spin-wheel/SpinWheelSvg.tsx
    42 modes/spin-wheel/spin-wheel-geometry.ts
   193 modes/spin-wheel/spin-wheel.logic.ts
    96 modes/usePickStageActions.ts
   169 modes/weighted-draw/LotteryBlowerStage.tsx
    93 modes/weighted-draw/LotteryWinnerPresenter.tsx
  6922 total
```

Verification scan (`find . -maxdepth 5 -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.mjs" \) -not -path "./node_modules/*" -not -path "./.next/*" | sort | xargs wc -l | awk '$1 > 225 && $2 != "total"'`): empty output (0 files > 225 lines).

---

## Literal Lint & Build Output

### `npm run lint`

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

*(Exited with code 0, 0 errors, 0 warnings)*

### `npm run build`

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 87ms
  Creating an optimized production build ...
✓ Compiled successfully in 5.5s
  Running TypeScript ...
  Finished TypeScript in 8.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6) 
  Generating static pages using 1 worker (2/6) 
  Generating static pages using 1 worker (4/6) 
✓ Generating static pages using 1 worker (6/6) in 547ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

*(Exited with code 0)*

---

## Literal `git diff --stat` Output

No `.git` directory exists in `/app/applet`. Literal command output:

```text
warning: Not a git repository. Use --no-index to compare two paths outside a working tree
```
