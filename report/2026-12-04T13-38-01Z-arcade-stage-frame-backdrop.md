# Arcade Stage Frame & Backdrop Cleanup Report

**Generated (UTC):** `2026-12-04T13-38-01Z`

## Summary of Changes
- Wrapped the `/pick` stage in `.arcade-stage-frame` (crimson frame border + ambient glow) with a top subtle glass sheen (`bg-gradient-to-b from-white/25 via-white/5 to-transparent dark:from-white/5`) over `.arcade-backdrop`.
- Removed solid `bg-zinc-50 dark:bg-zinc-950` wrapper override on `components/AppShell.tsx` and outer `bg-[#fffdfa]` wrapper on `modes/PickWorkspace.tsx` so `.arcade-backdrop` renders across every view.
- Removed white/zinc stage panel wrappers behind every pick mode so all 12 modes sit directly on `.arcade-backdrop`, applying `.arcade-floor` on mode floor surfaces, leaderboard panels, team columns, and presenter cards.
- Added `.arcade-action-slot` glossy red arcade button rules in `app/globals.css` (with reduced-motion support) and marquee plate styling with chasing bulbs on `modes/ModePickerPopover.tsx`.

---

## 1. Literal `grep -rnE "bg-white|bg-zinc" modes/` Output

```text
modes/slot-machine/SlotLeverArt.tsx:75:            <span className="absolute top-1 left-1.5 h-2.5 w-2.5 rounded-full bg-white/75" />
modes/slot-machine/SlotLeverArt.tsx:81:      <span className="mt-1 rounded bg-zinc-950/85 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-300">
modes/slot-machine/SlotReelColumn.tsx:50:              : "border-zinc-400/70 bg-white/25 dark:border-zinc-600/70 dark:bg-white/5"
modes/slot-machine/SlotCabinetFrame.tsx:68:          <div className="flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-zinc-950/90 px-3 py-0.5 shadow-inner">
modes/slot-machine/SlotCabinetFrame.tsx:105:          <div className="grid flex-1 grid-cols-3 gap-2.5 rounded-xl border-2 border-zinc-500 bg-zinc-950/85 p-2.5 shadow-inner">
modes/plinko/PlinkoBoard.tsx:70:        <span className="rounded bg-zinc-950/90 px-3 py-0.5 font-mono text-[10px] font-black tracking-widest text-amber-300">
modes/claw-machine/ClawCabinetStage.tsx:61:        <span className="rounded bg-zinc-950/90 px-3 py-0.5 font-mono text-xs font-extrabold tracking-widest text-amber-300 shadow-inner">
modes/claw-machine/ClawCabinetStage.tsx:97:            className="pointer-events-none absolute top-6 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-emerald-500/60 bg-white/95 px-3 py-1 text-center shadow-md dark:border-emerald-400/50 dark:bg-zinc-950/95"
modes/claw-machine/ClawCabinetStage.tsx:128:          className="absolute bottom-2 z-10 flex h-24 w-16 -translate-x-1/2 flex-col items-center justify-end overflow-hidden rounded-lg border-2 border-zinc-400 bg-zinc-900/90 p-1.5 shadow-inner dark:border-zinc-700"
modes/claw-machine/ClawCabinetStage.tsx:138:            className="absolute inset-x-1 top-1 h-4 origin-top rounded-sm border border-zinc-500 bg-zinc-700/90"
modes/claw-machine/ClawCabinetStage.tsx:192:            <span className="h-2.5 w-1 bg-zinc-400" />
modes/claw-machine/ClawCabinetStage.tsx:193:            <span className="h-1.5 w-5 rounded-full bg-zinc-600" />
modes/claw-machine/ClawCabinetStage.tsx:209:          <div className="flex h-6 w-5 flex-col items-center justify-center rounded border border-zinc-500 bg-zinc-700">
modes/claw-machine/ClawCabinetStage.tsx:210:            <span className="h-3.5 w-0.5 rounded-full bg-zinc-950" />
modes/claw-machine/ClawPlushToy.tsx:57:        <span className="-mt-1.5 max-w-[66px] truncate rounded border border-zinc-300 bg-white/95 px-1.5 py-0.5 text-[9px] font-semibold leading-none text-zinc-900 shadow-xs dark:border-zinc-700 dark:bg-zinc-950/95 dark:text-zinc-100">
modes/digit-roller/DigitRollerControlsBar.tsx:43:        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
modes/digit-roller/DigitRollerControlsBar.tsx:49:              : "bg-zinc-300 dark:bg-zinc-700"
modes/digit-roller/DigitRollerControlsBar.tsx:53:            className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
modes/digit-roller/DigitRollerControlsBar.tsx:65:        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
modes/digit-roller/DigitRollerGuard.tsx:39:          className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
modes/digit-roller/DigitReelColumn.tsx:122:      className={`relative rounded-xl border bg-zinc-950 p-1.5 shadow-inner transition-colors duration-150 ${frameClass}`}
modes/digit-roller/DigitReelColumn.tsx:131:              : "bg-zinc-800"
modes/digit-roller/DigitReelColumn.tsx:136:        className={`relative overflow-hidden rounded-lg bg-zinc-950 ring-1 ring-black/80 ${boxSizeClass}`}
modes/digit-roller/DigitReelColumn.tsx:179:          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2.5px] -translate-y-1/2 bg-zinc-950"
modes/digit-roller/SplitFlapBoard.tsx:89:            className="flex min-w-0 items-center gap-2 rounded border border-amber-500/50 bg-zinc-950/90 px-3 py-1 shadow-inner"
modes/digit-roller/SplitFlapBoard.tsx:109:          className="relative flex flex-col items-center gap-3 rounded-xl border border-zinc-950 bg-zinc-950/90 px-4 py-5 shadow-[inset_0_3px_12px_rgba(0,0,0,0.85)]"
modes/digit-roller/SplitFlapBoard.tsx:162:            className="flex items-center gap-3 rounded border border-amber-500/45 bg-zinc-950 px-3 py-1.5 shadow-inner"
modes/digit-roller/SplitFlapBoard.tsx:168:            <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-amber-100 ring-1 ring-amber-500/30">
modes/duck-race/DuckDenseTrack.tsx:103:              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-zinc-950/20 backdrop-blur-[1px]"
modes/duck-race/DuckDenseTrack.tsx:105:              <span className="flex h-20 w-20 items-center justify-center rounded-full border border-zinc-200 bg-white font-mono text-4xl font-semibold tabular-nums text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50">
modes/duck-race/DuckDenseTrack.tsx:141:                        : "border-zinc-200/80 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-950/40"
modes/duck-race/DuckRaceView.tsx:182:                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-zinc-950/20 backdrop-blur-[1px]"
modes/duck-race/DuckRaceView.tsx:184:                  <span className="flex h-20 w-20 items-center justify-center rounded-full border border-zinc-200 bg-white font-mono text-4xl font-semibold tabular-nums text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50">
modes/duck-race/DuckPondColumn.tsx:77:                      ? "bg-white/60 dark:bg-zinc-900/50"
modes/duck-race/DuckIllustration.tsx:51:                : "bg-white/95 text-zinc-900 ring-1 ring-zinc-300 dark:bg-zinc-900/95 dark:text-zinc-100 dark:ring-zinc-700"
modes/duck-race/DuckTopThreePodium.tsx:30:              ? "bg-zinc-200 text-zinc-900 border-zinc-400"
modes/duck-race/DuckTrackLane.tsx:42:            : "border-zinc-200/80 bg-white/85 dark:border-zinc-800 dark:bg-zinc-900/70"
modes/duck-race/DuckTrackLane.tsx:136:            <span className="rounded bg-white/85 px-1 font-mono text-[10px] font-bold tabular-nums text-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-100">
modes/flip-card/flip-card.gallery.tsx:37:      <div className="relative flex h-16 w-12 flex-col items-center justify-between overflow-hidden rounded-lg border-2 border-amber-400 bg-white p-1 text-center shadow-xs">
modes/flip-card/FlipCardDenseGrid.tsx:159:            <div className="relative max-w-lg overflow-hidden rounded-2xl border-2 border-amber-400 bg-white/95 px-6 py-5 text-center shadow-[0_0_24px_rgba(245,158,11,0.45)] backdrop-blur-sm dark:bg-zinc-900/95">
modes/hot-potato/HotPotatoAvatar.tsx:107:        <span className="-mt-1 max-w-[82px] truncate rounded border border-zinc-200 bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-zinc-900 shadow-xs dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100">
modes/coin-dice/CoinDiceFeltTable.tsx:61:          className="h-3.5 w-32 rounded-full bg-zinc-950 blur-[3px]"
modes/weighted-draw/WeightedDrawView.tsx:67:            className="h-8 rounded-lg border border-zinc-300 bg-white px-2 font-mono text-xs tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
modes/weighted-draw/LotteryBallArt.tsx:88:        <span className="max-w-[82px] truncate rounded border border-amber-400/70 bg-zinc-950 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-200 shadow-xs">
modes/PickPoolDrawer.tsx:99:                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-400 transition-colors hover:border-amber-400 hover:bg-zinc-800 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
modes/PickPoolDrawer.tsx:113:                  <div className="rounded-xl border border-amber-500/30 bg-zinc-950/80 shadow-inner">
modes/gift-box/GiftBoxArt.tsx:204:          className={`relative z-20 -mt-12 max-w-[140px] rounded-lg border-2 bg-white/95 px-2.5 py-1.5 text-center shadow-md dark:bg-zinc-950/95 ${
modes/gift-box/GiftBoxDenseGrid.tsx:39:    "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
modes/gift-box/GiftBoxDenseGrid.tsx:119:                    : "border-zinc-300/80 bg-white hover:not-disabled:scale-[1.03] hover:not-disabled:border-emerald-600 dark:border-zinc-700/80 dark:bg-zinc-900 dark:hover:not-disabled:border-emerald-400"
modes/gift-box/GiftBoxDenseGrid.tsx:162:              className={`max-w-lg rounded-2xl border-2 bg-white/95 px-6 py-5 text-center backdrop-blur-sm dark:bg-zinc-900/95 ${
modes/gift-box/GiftBoxTile.tsx:61:            : "border-zinc-300 bg-white hover:not-disabled:-translate-y-0.5 hover:not-disabled:border-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:not-disabled:border-emerald-400"
modes/PickHistoryPanel.tsx:102:          <div className="h-10 w-full animate-pulse rounded-xl bg-zinc-800/60" />
modes/PickHistoryPanel.tsx:103:          <div className="h-10 w-3/4 animate-pulse rounded-xl bg-zinc-800/60" />
modes/PickHistoryPanel.tsx:129:                  className="relative flex flex-col gap-1 rounded-xl border border-amber-500/40 bg-zinc-950/80 px-4 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
modes/PickStageStates.tsx:26:          className="inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800 shadow-[0_2px_0_#cbd5e1] transition-all hover:bg-rose-50 hover:text-rose-900 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-[#0c0d1c] dark:text-zinc-200 dark:shadow-[0_2px_0_#09090b] dark:hover:bg-zinc-800 dark:hover:text-amber-300"
modes/PickStageStates.tsx:41:        <div className="h-8 w-36 animate-pulse rounded-lg bg-rose-100/70 dark:bg-zinc-800/60" />
modes/PickStageStates.tsx:44:        <div className="h-44 w-full animate-pulse rounded-xl bg-rose-100/50 dark:bg-zinc-800/40" />
modes/team-splitter/TeamColumnsGrid.tsx:86:                <span className="shrink-0 rounded-full bg-zinc-950/35 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums">
modes/team-splitter/team-splitter.gallery.tsx:13:    <div className="flex flex-col items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-2xs dark:border-zinc-700 dark:bg-zinc-900">
modes/team-splitter/team-splitter.gallery.tsx:20:        <div className="flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
modes/PickTopBar.tsx:87:              className="h-9 w-full appearance-none rounded-xl border-2 border-zinc-300 bg-white pl-3 pr-8 font-display text-xs font-bold text-zinc-900 shadow-[0_2px_0_#cbd5e1] transition-all hover:border-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:shadow-[0_2px_0_#09090b]"
modes/ModePickerPopover.tsx:102:        <span className="inline-flex h-6 items-center gap-1.5 rounded-lg bg-zinc-950 px-2 shadow-inner">
modes/ModePickerPopover.tsx:143:            <span className="rounded bg-zinc-950/90 px-3 py-0.5 font-pixel text-xs font-bold tracking-widest text-amber-300 shadow-inner uppercase">
modes/ModePickerPopover.tsx:171:                      : "border-zinc-200 bg-white hover:border-rose-400 hover:bg-rose-50/40 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-rose-800/80 dark:hover:bg-rose-950/30"
```

### Intentional Remaining Occurrences (Zero Stage-Backdrop Panels Remain)
1. **Hardware Cabinets, Reels & Marquee Plates**:
   - `SlotLeverArt.tsx` (handle specular dot & label pill)
   - `SlotReelColumn.tsx` (active column highlight tint)
   - `SlotCabinetFrame.tsx` (marquee readout pill & reel bay ink housing)
   - `PlinkoBoard.tsx` (`PLINKO` marquee header pill)
   - `ClawCabinetStage.tsx` (`LUCKY CLAW` sign, caught HUD badge, prize chute bay/flap, joystick base/shaft)
   - `DigitReelColumn.tsx` & `SplitFlapBoard.tsx` (split-flap cabinet drum, hinge slit, counter plate)
2. **Dark Ink Panels & Chrome Controls**:
   - `PickPoolDrawer.tsx`, `PickHistoryPanel.tsx` (dark ink drawer body, ticket cards, skeleton bars)
   - `PickTopBar.tsx`, `ModePickerPopover.tsx`, `PickStageStates.tsx` (pool `<select>`, marquee plates, game tiles, present exit button, loading skeleton)
   - `DigitRollerControlsBar.tsx`, `DigitRollerGuard.tsx`, `WeightedDrawView.tsx` (header form `<select>`, switches, secondary reset/edit buttons)
3. **Cards, Nameplates, Badges & Art Highlights**:
   - `ClawPlushToy.tsx`, `DuckIllustration.tsx`, `HotPotatoAvatar.tsx`, `LotteryBallArt.tsx`, `GiftBoxArt.tsx` (item nametag pills & reveal tags)
   - `FlipCardDenseGrid.tsx`, `GiftBoxTile.tsx`, `GiftBoxDenseGrid.tsx`, `flip-card.gallery.tsx`, `team-splitter.gallery.tsx` (interactive playing cards, revealed overlays, gallery previews)
   - `DuckTrackLane.tsx`, `DuckPondColumn.tsx`, `DuckDenseTrack.tsx`, `DuckRaceView.tsx`, `DuckTopThreePodium.tsx` (lane row cards, progress pills, silver medal badge, countdown badge)
   - `TeamColumnsGrid.tsx` (count pill inside draped team banner)
   - `CoinDiceFeltTable.tsx` (cast shadow under tossed coin/die)

---

## 2. Literal `npm run lint` Output

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```
*(Exited cleanly with code `0`, 0 errors, 0 warnings.)*

---

## 3. Literal `npm run build` Output

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 13.5s
  Running TypeScript ...
  Finished TypeScript in 12.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 639ms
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

## 4. Literal Line Counts (`wc -l`)

```text
   183 app/globals.css
   156 components/AppShell.tsx
   237 modes/PickWorkspace.tsx
   211 modes/ModePickerPopover.tsx
    99 modes/PickStageStates.tsx
   190 modes/plinko/PlinkoView.tsx
    53 modes/plinko/PlinkoRosterLegend.tsx
   168 modes/team-splitter/TeamSplitterView.tsx
   144 modes/team-splitter/TeamColumnsGrid.tsx
    36 modes/weighted-draw/WeightedDrawResultStage.tsx
    93 modes/weighted-draw/LotteryWinnerPresenter.tsx
   139 modes/duck-race/DuckPhotoFinishBanner.tsx
   206 modes/spin-wheel/SpinWheelView.tsx
   189 modes/slot-machine/SlotMachineView.tsx
   177 modes/claw-machine/ClawMachineView.tsx
   147 modes/coin-dice/CoinDiceView.tsx
   121 modes/coin-dice/CoinDiceStatusReadout.tsx
   180 modes/digit-roller/DigitRollerView.tsx
    47 modes/digit-roller/DigitRollerGuard.tsx
   207 modes/duck-race/DuckRaceView.tsx
   184 modes/duck-race/DuckDenseTrack.tsx
   207 modes/flip-card/FlipCardView.tsx
   192 modes/flip-card/FlipCardDenseGrid.tsx
   145 modes/gift-box/GiftBoxComfortableStage.tsx
   196 modes/gift-box/GiftBoxDenseGrid.tsx
   163 modes/hot-potato/HotPotatoView.tsx
   203 modes/hot-potato/HotPotatoArena.tsx
  4273 total
```
