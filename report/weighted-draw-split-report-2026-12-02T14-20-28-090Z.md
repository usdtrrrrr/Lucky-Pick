# WeightedDrawView Split Report

Generated: 2026-12-02T14:20:28.091Z

## Summary of Changes
Split `modes/weighted-draw/WeightedDrawView.tsx` (291 lines -> 118 lines) inside `modes/weighted-draw/` with zero cross-sibling mode imports and identical behavior and visuals:
- `modes/weighted-draw/useWeightedDraw.ts` (123 lines) — mode-local hook encapsulating draw count/duplicates state, rolling timers, reduced-motion handling, probability calculation, and draw execution.
- `modes/weighted-draw/WeightedDrawResultStage.tsx` (97 lines) — animated center stage for rolling, result, and ready states.
- `modes/weighted-draw/WeightedDrawOddsList.tsx` (58 lines) — pool item weight and base odds list.

## Line Count of Every File in `modes/`
```text
   37 modes/index.ts
   12 modes/mode-module.interface.ts
  149 modes/PickHistoryPanel.tsx
  114 modes/PickWorkspaceSidebar.tsx
  168 modes/PickWorkspace.tsx
   20 modes/registry.ts
   31 modes/spin-wheel/index.ts
  224 modes/spin-wheel/spin-wheel.logic.ts
  138 modes/spin-wheel/SpinWheelSvg.tsx
  245 modes/spin-wheel/SpinWheelView.tsx
   93 modes/usePickWorkspaceState.ts
   26 modes/weighted-draw/index.ts
  123 modes/weighted-draw/useWeightedDraw.ts
  109 modes/weighted-draw/weighted-draw.logic.ts
   58 modes/weighted-draw/WeightedDrawOddsList.tsx
   97 modes/weighted-draw/WeightedDrawResultStage.tsx
  118 modes/weighted-draw/WeightedDrawView.tsx
 1762 total
```

## Full Contents of `modes/weighted-draw/WeightedDrawView.tsx`
```tsx
"use client";

import { Dices, RotateCcw } from "lucide-react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModeRendererProps } from "../mode-module.interface";
import { useWeightedDraw } from "./useWeightedDraw";
import { WeightedDrawOddsList } from "./WeightedDrawOddsList";
import { WeightedDrawResultStage } from "./WeightedDrawResultStage";

export function WeightedDrawView({
  pool,
  isRecording,
  onPickComplete,
}: ModeRendererProps) {
  const {
    totalWeight,
    probabilitiesByItemId,
    maxDrawCount,
    clampedDrawCount,
    allowDuplicates,
    isRolling,
    previewLabel,
    lastResult,
    selectedIds,
    setDrawCount,
    setAllowDuplicates,
    handleRunDraw,
  } = useWeightedDraw({ pool, isRecording, onPickComplete });

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Weighted Random Draw</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {pool.items.length} {pool.items.length === 1 ? "item" : "items"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="whitespace-nowrap">Draw count</span>
            <select
              value={clampedDrawCount}
              onChange={(event) => setDrawCount(Number(event.target.value))}
              disabled={isRolling || pool.items.length === 0}
              aria-label="Number of items to draw"
              className="h-9 rounded-md border border-zinc-300 bg-white px-2.5 font-mono text-xs tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
            >
              {Array.from({ length: maxDrawCount }, (_, index) => index + 1).map(
                (count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                )
              )}
            </select>
          </label>

          {clampedDrawCount > 1 ? (
            <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 whitespace-nowrap dark:text-zinc-400">
              <input
                type="checkbox"
                checked={allowDuplicates}
                onChange={(event) => setAllowDuplicates(event.target.checked)}
                disabled={isRolling}
                className="h-3.5 w-3.5 rounded border-zinc-300 accent-emerald-600 dark:border-zinc-700 dark:accent-emerald-400"
              />
              <span>Allow repeats</span>
            </label>
          ) : null}

          <button
            type="button"
            onClick={handleRunDraw}
            disabled={pool.items.length === 0 || isRolling || isRecording}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
          >
            {lastResult ? (
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Dices className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isRolling
                ? "Drawing..."
                : lastResult
                  ? "Draw again"
                  : "Run draw"}
            </span>
          </button>
        </div>
      </div>

      <WeightedDrawResultStage
        isRolling={isRolling}
        previewLabel={previewLabel}
        lastResult={lastResult}
      />

      <WeightedDrawOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        selectedIds={selectedIds}
      />
    </div>
  );
}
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
✓ Running next.config.ts took 73ms

  Creating an optimized production build ...
✓ Compiled successfully in 9.9s
  Running TypeScript ...
  Finished TypeScript in 6.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 383ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick


○  (Static)  prerendered as static content
```
