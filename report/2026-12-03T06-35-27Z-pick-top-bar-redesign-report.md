# Pick Page Top Control Bar Redesign Report

Timestamp (UTC): `2026-12-03T06-35-27Z`

## Summary
- Removed `modes/PickWorkspaceSidebar.tsx`.
- Added `modes/PickTopBar.tsx` with a saved list dropdown (showing item count and `[Range]` tag), a `"Manage"` link to `/lists`, and a horizontally scrollable row of mode icon chips with active highlighting and descriptions moved to `title` tooltips and `aria-label` attributes.
- Updated `modes/PickWorkspace.tsx` to render the stage at full content width below `PickTopBar`.

## Lint Output (`npm run lint`)

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

(Exited with code 0, zero warnings or errors.)

## Build Output (`npm run build`)

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 59ms
  Creating an optimized production build ...
✓ Compiled successfully in 2.2s
  Running TypeScript ...
  Finished TypeScript in 4.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5)
  Generating static pages using 1 worker (2/5)
  Generating static pages using 1 worker (3/5)
✓ Generating static pages using 1 worker (5/5) in 429ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

## Line Counts of Changed Files

```text
  135 modes/PickTopBar.tsx
  167 modes/PickWorkspace.tsx
  302 total
```

(`modes/PickWorkspaceSidebar.tsx` deleted.)

## Full Contents of `modes/PickTopBar.tsx`

```tsx
"use client";

import {
  ChevronDown,
  Dices,
  Disc,
  Flame,
  Flag,
  Gift,
  Grid3x3,
  Hash,
  Layers,
  Magnet,
  Shuffle,
  Triangle,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ModeId, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";

interface PickTopBarProps {
  pools: Pool[];
  activePool: Pool | null;
  enabledModes: ModeModule[];
  activeMode: ModeModule | null;
  onSelectPool: (poolId: string) => void;
  onSelectMode: (modeId: ModeId) => void;
}

const MODE_ICON_MAP: Record<string, LucideIcon> = {
  "weighted-draw": Shuffle,
  "spin-wheel": Disc,
  "flip-card": Layers,
  "slot-machine": Grid3x3,
  "gift-box": Gift,
  "duck-race": Flag,
  plinko: Triangle,
  "hot-potato": Flame,
  "claw-machine": Magnet,
  "coin-dice": Dices,
  "team-splitter": Users,
  "digit-roller": Hash,
};

export function PickTopBar({
  pools,
  activePool,
  enabledModes,
  activeMode,
  onSelectPool,
  onSelectMode,
}: PickTopBarProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-zinc-200 bg-zinc-50/70 px-4 py-3 lg:flex-row lg:items-center lg:gap-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <label htmlFor="pick-pool-select" className="sr-only">
          Saved list
        </label>
        <div className="relative min-w-[210px] flex-1 sm:flex-initial">
          <select
            id="pick-pool-select"
            value={activePool?.id ?? ""}
            disabled={pools.length === 0}
            onChange={(event) => onSelectPool(event.target.value)}
            className="h-9 w-full appearance-none rounded-lg border border-zinc-300 bg-white pl-3 pr-8 text-xs font-medium text-zinc-900 transition-colors hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600 dark:focus-visible:outline-emerald-400"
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

        <Link
          href="/lists"
          className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-emerald-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-emerald-400 dark:hover:bg-zinc-800 dark:focus-visible:outline-emerald-400"
        >
          Manage
        </Link>
      </div>

      <div
        role="group"
        aria-label="Pick modes"
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
      >
        {enabledModes.map((mode) => {
          const isSelected = mode.id === activeMode?.id;
          const needsMoreItems =
            activePool !== null && activePool.items.length < mode.minItems;
          const Icon = MODE_ICON_MAP[mode.id] ?? Shuffle;
          const accessibleLabel = needsMoreItems
            ? `${mode.name}: ${mode.description} (Requires at least ${mode.minItems} items)`
            : `${mode.name}: ${mode.description}`;

          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={accessibleLabel}
              title={mode.description}
              onClick={() => onSelectMode(mode.id)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:focus-visible:outline-emerald-400 ${
                isSelected
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{mode.name}</span>
              {needsMoreItems ? (
                <span className="font-mono text-[11px] tabular-nums text-amber-700 dark:text-amber-400">
                  · Min {mode.minItems}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
```
