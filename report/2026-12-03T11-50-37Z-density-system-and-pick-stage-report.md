# Density System, Viewport-Fit Stage & Mode Popover Report

- **Timestamp (UTC)**: `2026-12-03T11-50-37Z`
- **Scope**: Shared density tier helper (`comfortable` <= 12, `compact` 13–30, `dense` 31+), passing `densityTier` to every mode view, viewport-fit `/pick` stage with slim single-line header, positioned `"Mode"` popover grid replacing the mode chip row, and collapsible odds lists collapsed by default when `densityTier !== "comfortable"`.

## Summary of Changes

- **Density tier types & pure helper**:
  - Added `DensityTier` (`"comfortable" | "compact" | "dense"`) to `types/domain.ts` and re-exported in `types/index.ts`.
  - Created `lib/pick/density.ts` with `getDensityTier(itemCount)`, `isOddsCollapsedByDefault(tier)`, and `getDensityTierLabel(tier)`.
  - Added required `densityTier: DensityTier` to `ModeRendererProps` in `modes/mode-module.interface.ts` and forwarded it from `modes/PickWorkspace.tsx` to every registered mode view.
- **Viewport-fit `/pick` stage & slim title row**:
  - Added optional `viewportLocked?: boolean` prop to `components/AppShell.tsx` and enabled `<AppShell viewportLocked>` in `app/pick/page.tsx` so the `/pick` page uses `h-dvh overflow-hidden` and fits the remaining viewport height with no page scroll.
  - Compressed `PickWorkspaceHeader` in `modes/PickStageStates.tsx` to one slim horizontal line displaying the title, active density tier, and list/mode counts.
  - Updated `modes/PickWorkspace.tsx` so the stage container fills remaining viewport height (`min-h-0 flex-1 overflow-y-auto`) without page scrolling.
- **Mode popover grid**:
  - Created `modes/ModeIcon.tsx` and `modes/ModePickerPopover.tsx` to replace the horizontal chip row in `modes/PickTopBar.tsx` with a `"Mode"` button opening a viewport-clamped popover grid showing mode icons, names, and short descriptions beside the trigger button, with Escape and outside-click dismissal.
- **Collapsible odds lists**:
  - Created `components/pick/CollapsibleOddsSection.tsx` (exported from `components/index.ts`), expanded by default for `comfortable` and collapsed by default for `compact` and `dense`.
  - Wired `CollapsibleOddsSection` into all odds/slice/prize lists across `weighted-draw`, `spin-wheel`, `slot-machine`, `duck-race`, `plinko`, `hot-potato`, `claw-machine`, `coin-dice`, `flip-card`, and extracted `modes/gift-box/GiftBoxOddsList.tsx`, while passing `densityTier` to `team-splitter` and `digit-roller` as well.

## Verification Script Output (Counts 1–60)

```text
=== Density Tier Verification (counts 1..60) ===
Thresholds: comfortable <= 12, compact 13-30, dense >= 31
  counts  1..12 -> comfortable | odds collapsed by default: false
  counts 13..30 -> compact     | odds collapsed by default: true
  counts 31..60 -> dense       | odds collapsed by default: true
Totals: comfortable=12, compact=18, dense=30 (sum=60)
Boundary checks: 1=comfortable, 12=comfortable, 13=compact, 30=compact, 31=dense, 60=dense
PASS: all 60 counts match expected density tiers and default odds collapse states.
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

✓ Running next.config.ts took 52ms
  Creating an optimized production build ...
✓ Compiled successfully in 5.0s
  Running TypeScript ...
  Finished TypeScript in 8.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 448ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

Exit code: `0`

## Line Counts of Changed & Created Files (All < 250 lines)

```text
    95 types/domain.ts
    25 types/index.ts
    30 lib/pick/density.ts
    91 components/AppShell.tsx
    12 components/index.ts
    85 components/pick/CollapsibleOddsSection.tsx
    17 app/pick/page.tsx
    14 modes/mode-module.interface.ts
    49 modes/ModeIcon.tsx
   236 modes/ModePickerPopover.tsx
   130 modes/PickTopBar.tsx
   124 modes/PickStageStates.tsx
   238 modes/PickWorkspace.tsx
   140 modes/weighted-draw/WeightedDrawView.tsx
    70 modes/weighted-draw/WeightedDrawOddsList.tsx
   174 modes/spin-wheel/SpinWheelView.tsx
    87 modes/spin-wheel/SpinWheelSliceList.tsx
   231 modes/slot-machine/SlotMachineView.tsx
    72 modes/slot-machine/SlotMachineOddsList.tsx
   214 modes/duck-race/DuckRaceView.tsx
    88 modes/duck-race/DuckRaceOddsList.tsx
   190 modes/plinko/PlinkoView.tsx
    88 modes/plinko/PlinkoOddsList.tsx
   184 modes/hot-potato/HotPotatoView.tsx
    88 modes/hot-potato/HotPotatoOddsList.tsx
   195 modes/claw-machine/ClawMachineView.tsx
    88 modes/claw-machine/ClawOddsList.tsx
   229 modes/coin-dice/CoinDiceView.tsx
    70 modes/coin-dice/CoinDiceOddsList.tsx
   228 modes/flip-card/FlipCardView.tsx
   193 modes/gift-box/GiftBoxView.tsx
    91 modes/gift-box/GiftBoxOddsList.tsx
   176 modes/team-splitter/TeamSplitterView.tsx
   247 modes/digit-roller/DigitRollerView.tsx
  4289 total
```
