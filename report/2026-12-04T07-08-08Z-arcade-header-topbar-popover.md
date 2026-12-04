# Arcade Header, Top Bar, and Mode Popover Verification Report

**Timestamp:** 2026-12-04T07:08:08Z
**Target:** Restyle app header, navigation, sound & theme toggles, /pick slim bar and Mode popover with Arcade primitives (marquee strip, chasing bulbs, chunky dropdown and buttons, big red arcade action button, game-select grid of tiles with icons, Focus mode, AA contrast, reduced motion).

## 1. Literal Lint Output
`npm run lint`

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## 2. Literal Build Output
`npm run build`

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 65ms
  Creating an optimized production build ...
✓ Compiled successfully in 5.2s
  Running TypeScript ...
  Finished TypeScript in 6.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 524ms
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

## 3. File Line Counts
`wc -l` on modified and created files:

```text
   26 components/SoundToggle.tsx
   69 components/ThemeToggle.tsx
  156 components/AppShell.tsx
  103 modes/useFocusMode.ts
   44 lib/pick/focus-session.ts
  206 modes/ModePickerPopover.tsx
  203 modes/PickTopBar.tsx
  231 modes/PickWorkspace.tsx
 1038 total
```
All files are strictly under the 250-line limit defined by RULES.md.

## 4. Full Contents of the Slim Bar (`modes/PickTopBar.tsx`)

```tsx
// modes/PickTopBar.tsx — Slim ~48px Arcade /pick control bar with marquee strip, chunky dropdown, and buttons
"use client";

import { ChevronDown, Focus, History, List, Maximize2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button, Chip } from "@/components/ui";
import type { ModeId, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { ModePickerPopover } from "./ModePickerPopover";

interface PickTopBarProps {
  pools: Pool[];
  activePool: Pool | null;
  excludedCount: number;
  enabledModes: ModeModule[];
  activeMode: ModeModule | null;
  poolItemCount: number;
  historyCount: number;
  isPoolDrawerOpen: boolean;
  isHistoryExpanded: boolean;
  canPresent: boolean;
  isFocusMode?: boolean;
  onActionSlotChange: (el: HTMLDivElement | null) => void;
  onSelectPool: (poolId: string) => void;
  onSelectMode: (modeId: ModeId) => void;
  onRestoreExcluded: () => void;
  onTogglePoolDrawer: () => void;
  onToggleHistory: () => void;
  onEnterPresent: () => void;
  onToggleFocus?: () => void;
}

export function PickTopBar({
  pools,
  activePool,
  excludedCount,
  enabledModes,
  activeMode,
  poolItemCount,
  historyCount,
  isPoolDrawerOpen,
  isHistoryExpanded,
  canPresent,
  isFocusMode = false,
  onActionSlotChange,
  onSelectPool,
  onSelectMode,
  onRestoreExcluded,
  onTogglePoolDrawer,
  onToggleHistory,
  onEnterPresent,
  onToggleFocus,
}: PickTopBarProps) {
  return (
    <div
      className={`relative z-20 shrink-0 transition-all duration-200 ${
        isFocusMode
          ? "group h-2.5 overflow-hidden hover:h-auto focus-within:h-auto"
          : ""
      }`}
    >
      {/* Focus Mode top handle indicator */}
      {isFocusMode && (
        <div
          tabIndex={0}
          role="button"
          aria-label="Reveal controls bar"
          className="flex h-2.5 w-full items-center justify-center bg-rose-900/80 group-hover:hidden group-focus-within:hidden cursor-pointer"
        >
          <span className="h-1 w-20 rounded-full bg-amber-400 shadow-xs" />
        </div>
      )}

      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-rose-800 bg-[#fffdfa]/95 px-3 py-1.5 shadow-md backdrop-blur-sm dark:border-rose-950 dark:bg-[#0c0e22]/95">
        {/* Left Controls: List dropdown, Manage, Game Marquee Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Chunky list dropdown */}
          <div className="relative min-w-[170px] sm:min-w-[195px]">
            <label htmlFor="pick-pool-select" className="sr-only">
              Saved list
            </label>
            <select
              id="pick-pool-select"
              value={activePool?.id ?? ""}
              disabled={pools.length === 0}
              onChange={(event) => onSelectPool(event.target.value)}
              className="h-9 w-full appearance-none rounded-xl border-2 border-zinc-300 bg-white pl-3 pr-8 font-display text-xs font-bold text-zinc-900 shadow-[0_2px_0_#cbd5e1] transition-all hover:border-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:shadow-[0_2px_0_#09090b]"
            >
              {pools.length === 0 ? (
                <option value="">No saved lists</option>
              ) : (
                pools.map((pool) => (
                  <option key={pool.id} value={pool.id}>
                    {pool.name}
                    {pool.kind === "range" ? " [Range]" : ""} ({pool.items.length})
                  </option>
                ))
              )}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
          </div>

          <Link href="/lists">
            <Button variant="secondary" size="sm">
              Manage
            </Button>
          </Link>

          {/* Marquee Strip Game Selector */}
          <ModePickerPopover
            enabledModes={enabledModes}
            activeMode={activeMode}
            activePool={activePool}
            onSelectMode={onSelectMode}
          />

          {excludedCount > 0 ? (
            <button
              type="button"
              onClick={onRestoreExcluded}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-amber-600 bg-amber-50 px-2.5 text-xs font-semibold text-amber-950 shadow-[0_2px_0_#d97706] hover:bg-amber-100 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-200"
            >
              <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {excludedCount} excluded · Restore
              </span>
            </button>
          ) : null}
        </div>

        {/* Right Controls: Mode Action Slot, Pool, History, Focus, Present */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Mode's Primary Action slot with Big Red Arcade styling */}
          <div
            ref={onActionSlotChange}
            className="arcade-action-slot flex flex-wrap items-center gap-2 shrink-0"
          />

          {/* Pool Drawer Toggle with gold item-count badge */}
          <Button
            variant={isPoolDrawerOpen ? "gold" : "secondary"}
            size="sm"
            onClick={onTogglePoolDrawer}
            aria-expanded={isPoolDrawerOpen}
            icon={<List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          >
            <span className="flex items-center gap-1.5">
              <span>Pool</span>
              <Chip variant={isPoolDrawerOpen ? "crimson" : "gold"} size="sm">
                {poolItemCount}
              </Chip>
            </span>
          </Button>

          {/* History Edge Tab/Bar Toggle with badge */}
          <Button
            variant={isHistoryExpanded ? "gold" : "secondary"}
            size="sm"
            onClick={onToggleHistory}
            aria-expanded={isHistoryExpanded}
            icon={<History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          >
            <span className="flex items-center gap-1.5">
              <span>History</span>
              <Chip variant={isHistoryExpanded ? "crimson" : "gold"} size="sm">
                {historyCount}
              </Chip>
            </span>
          </Button>

          {/* Focus Mode button */}
          {onToggleFocus && (
            <Button
              variant={isFocusMode ? "gold" : "secondary"}
              size="sm"
              onClick={onToggleFocus}
              aria-pressed={isFocusMode}
              title="Toggle Focus Mode (Press F)"
              icon={<Focus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            >
              <span className="hidden sm:inline">Focus</span>
            </Button>
          )}

          {/* Present Mode button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={onEnterPresent}
            disabled={!canPresent}
            icon={<Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          >
            <span className="hidden sm:inline">Present</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
```
