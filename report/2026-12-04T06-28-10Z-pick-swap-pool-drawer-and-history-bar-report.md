# `/pick` Swap Report: Portal-Backed Pool Drawer & Bottom History Bar

**Timestamp:** `2026-12-04T06:28:10Z`

## Summary of Changes

1. **Pool Drawer via Shared Portal (`components/pick/CollapsibleOddsSection.tsx`, `modes/PickPoolDrawer.tsx`, `modes/PickTopBar.tsx`):**
   - Added `PoolDrawerPortalContext` to `components/pick/CollapsibleOddsSection.tsx` and exported it from `components/index.ts`.
   - When mounted inside `PickWorkspace`, `CollapsibleOddsSection` portals its rendered card into the right-hand `PickPoolDrawer` body when the drawer is open (and renders `null` when closed or in Present mode), requiring **zero edits** to any mode's `*OddsList.tsx` or `SpinWheelSliceList.tsx`.
   - Replaced the top-bar History toggle with a **Pool** button and item-count badge (`poolItemCount`).
   - Replaced `PickHistoryDrawer` with `PickPoolDrawer`, including a CSS `peer-empty` fallback item list for modes without a `CollapsibleOddsSection` (`digit-roller`, `team-splitter`).
2. **Bottom Pick History Bar (`modes/PickHistoryBar.tsx`):**
   - Pinned a slim (`h-9`) bar at the bottom of the `/pick` stage displaying the pick count and the last pick summary (`label` + mode name), collapsed by default.
   - Expands upward into a panel capped at `max-h-[40%]` of the stage container with internal scrolling and **Clear history** (via `PickHistoryPanel`).
3. **Present Mode & Existing Controls (`modes/PickWorkspace.tsx`):**
   - Both `PickPoolDrawer` and `PickHistoryBar` (and `PickTopBar`) are hidden while `isPresenting` is true.
   - `PickResultModal` and the excluded-items restore chip remain intact.

---

## Line Counts (`wc -l`) of Changed Files

```text
  122 components/pick/CollapsibleOddsSection.tsx
   16 components/index.ts
  139 modes/PickPoolDrawer.tsx
  132 modes/PickHistoryBar.tsx
  130 modes/PickTopBar.tsx
  234 modes/PickWorkspace.tsx
  773 total
```

(Deleted: `modes/PickHistoryDrawer.tsx`)

---

## Literal `grep -rn CollapsibleOddsSection modes/` Output

```text
modes/claw-machine/ClawOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/claw-machine/ClawOddsList.tsx:26:      <CollapsibleOddsSection
modes/claw-machine/ClawOddsList.tsx:66:      </CollapsibleOddsSection>
modes/spin-wheel/SpinWheelSliceList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/spin-wheel/SpinWheelSliceList.tsx:24:      <CollapsibleOddsSection
modes/spin-wheel/SpinWheelSliceList.tsx:76:      </CollapsibleOddsSection>
modes/flip-card/FlipCardOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/flip-card/FlipCardOddsList.tsx:26:      <CollapsibleOddsSection
modes/flip-card/FlipCardOddsList.tsx:61:      </CollapsibleOddsSection>
modes/slot-machine/SlotMachineOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/slot-machine/SlotMachineOddsList.tsx:26:      <CollapsibleOddsSection
modes/slot-machine/SlotMachineOddsList.tsx:61:      </CollapsibleOddsSection>
modes/duck-race/DuckRaceOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/duck-race/DuckRaceOddsList.tsx:26:      <CollapsibleOddsSection
modes/duck-race/DuckRaceOddsList.tsx:61:      </CollapsibleOddsSection>
modes/plinko/PlinkoOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/plinko/PlinkoOddsList.tsx:26:      <CollapsibleOddsSection
modes/plinko/PlinkoOddsList.tsx:66:      </CollapsibleOddsSection>
modes/weighted-draw/WeightedDrawOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/weighted-draw/WeightedDrawOddsList.tsx:24:      <CollapsibleOddsSection
modes/weighted-draw/WeightedDrawOddsList.tsx:59:      </CollapsibleOddsSection>
modes/gift-box/GiftBoxOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/gift-box/GiftBoxOddsList.tsx:38:      <CollapsibleOddsSection
modes/gift-box/GiftBoxOddsList.tsx:77:      </CollapsibleOddsSection>
modes/hot-potato/HotPotatoOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/hot-potato/HotPotatoOddsList.tsx:26:      <CollapsibleOddsSection
modes/hot-potato/HotPotatoOddsList.tsx:66:      </CollapsibleOddsSection>
modes/coin-dice/CoinDiceOddsList.tsx:4:import { CollapsibleOddsSection } from "@/components";
modes/coin-dice/CoinDiceOddsList.tsx:26:      <CollapsibleOddsSection
modes/coin-dice/CoinDiceOddsList.tsx:61:      </CollapsibleOddsSection>
modes/PickPoolDrawer.tsx:98:              {/* Target container populated via portal from active mode's CollapsibleOddsSection */}
modes/PickPoolDrawer.tsx:101:              {/* Fallback shown only when active mode has no CollapsibleOddsSection */}
```

---

## Literal Lint & Build Output

### `npm run lint`

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

*(Exited with code 0)*

### `npm run build`

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 78ms
  Creating an optimized production build ...
✓ Compiled successfully in 6.8s
  Running TypeScript ...
  Finished TypeScript in 10.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6) 
  Generating static pages using 1 worker (2/6) 
  Generating static pages using 1 worker (4/6) 
✓ Generating static pages using 1 worker (6/6) in 648ms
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

## Full Contents of `components/pick/CollapsibleOddsSection.tsx`

```tsx
// components/pick/CollapsibleOddsSection.tsx — Shared pool/odds section that portals into the /pick Pool drawer when hosted in PickWorkspace
"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { isOddsCollapsedByDefault } from "@/lib/pick/density";
import type { DensityTier } from "@/types";

export interface PoolDrawerPortalContextValue {
  container: HTMLElement | null;
}

export const PoolDrawerPortalContext = createContext<
  PoolDrawerPortalContextValue | undefined
>(undefined);

interface CollapsibleOddsSectionProps {
  title: string;
  itemCount: number;
  densityTier: DensityTier;
  summaryRight?: ReactNode;
  children: ReactNode;
}

export function CollapsibleOddsSection({
  title,
  itemCount,
  densityTier,
  summaryRight,
  children,
}: CollapsibleOddsSectionProps) {
  const portalContext = useContext(PoolDrawerPortalContext);
  const contentId = useId();
  const [override, setOverride] = useState<{
    tier: DensityTier;
    open: boolean;
  } | null>(null);

  if (portalContext !== undefined) {
    if (!portalContext.container) {
      return null;
    }

    return createPortal(
      <section className="flex flex-col rounded-lg border border-zinc-200 bg-zinc-50/40 dark:border-zinc-800 dark:bg-zinc-950/30">
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
            <span className="truncate">{title}</span>
            <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
              ({itemCount})
            </span>
          </div>
          {summaryRight ? (
            <div className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
              {summaryRight}
            </div>
          ) : null}
        </div>

        <div className="px-3 py-2.5">{children}</div>
      </section>,
      portalContext.container
    );
  }

  const defaultOpen = !isOddsCollapsedByDefault(densityTier);
  const isOpen = override?.tier === densityTier ? override.open : defaultOpen;

  const handleToggle = () => {
    setOverride({ tier: densityTier, open: !isOpen });
  };

  return (
    <section className="rounded-lg border border-zinc-200 bg-zinc-50/40 dark:border-zinc-800 dark:bg-zinc-950/30">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded text-left text-xs font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:text-zinc-300 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
        >
          {isOpen ? (
            <ChevronDown
              className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
          ) : (
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
          )}
          <span className="truncate">{title}</span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
            ({itemCount})
          </span>
        </button>

        {summaryRight ? (
          <div className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
            {summaryRight}
          </div>
        ) : (
          <span className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400">
            {isOpen ? "Hide" : "Show"}
          </span>
        )}
      </div>

      {isOpen ? (
        <div
          id={contentId}
          className="max-h-48 overflow-y-auto border-t border-zinc-200 px-3 py-2 dark:border-zinc-800"
        >
          {children}
        </div>
      ) : null}
    </section>
  );
}
```

---

## Full Contents of `modes/PickHistoryBar.tsx`

```tsx
// modes/PickHistoryBar.tsx — Slim bottom stage bar showing pick count and last pick, expanding upward up to 40% stage height
"use client";

import { ChevronDown, ChevronUp, History } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import type { PickRecord, Pool } from "@/types";
import { PickHistoryPanel } from "./PickHistoryPanel";
import { getMode } from "./registry";

interface PickHistoryBarProps {
  pool: Pool | null;
  records: PickRecord[];
  isLoading: boolean;
  onClearHistory: () => Promise<number>;
}

export function PickHistoryBar({
  pool,
  records,
  isLoading,
  onClearHistory,
}: PickHistoryBarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isExpanded, setIsExpanded] = useState(false);

  const lastPickSummary = useMemo(() => {
    const latest = records[0];
    if (!latest) return null;

    const labelById = new Map<string, string>();
    for (const item of pool?.items ?? []) {
      labelById.set(item.id, item.label);
    }

    const labels =
      latest.selectedItemLabels && latest.selectedItemLabels.length > 0
        ? latest.selectedItemLabels
        : latest.selectedItemIds.map((id) => labelById.get(id) ?? id);
    const modeName = getMode(latest.modeId)?.name ?? latest.modeId;

    return {
      text: labels.join(", "),
      modeName,
    };
  }, [pool?.items, records]);

  return (
    <>
      <AnimatePresence>
        {isExpanded ? (
          <motion.section
            aria-label="Pick history drawer panel"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute inset-x-0 bottom-9 z-30 flex max-h-[40%] flex-col overflow-hidden border-t border-zinc-200 bg-white/95 shadow-lg backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-900/95"
          >
            <div className="min-h-0 flex-1 overflow-y-auto">
              {pool ? (
                <PickHistoryPanel
                  key={pool.id}
                  pool={pool}
                  records={records}
                  isLoading={isLoading}
                  onClearHistory={onClearHistory}
                />
              ) : (
                <div className="px-5 py-6 text-xs text-zinc-500 dark:text-zinc-400">
                  Select a saved list to inspect its pick history.
                </div>
              )}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <div className="relative z-30 flex h-9 shrink-0 items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/95 px-4 text-xs dark:border-zinc-800 dark:bg-zinc-900/90">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 items-center gap-2 text-left transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
        >
          <History
            className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span className="shrink-0 font-semibold text-zinc-800 dark:text-zinc-200">
            History
          </span>
          <span className="shrink-0 rounded bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            {records.length}
          </span>

          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
            ·
          </span>

          {lastPickSummary ? (
            <span className="min-w-0 truncate text-zinc-600 dark:text-zinc-400">
              Last:{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {lastPickSummary.text}
              </span>{" "}
              <span className="text-zinc-400 dark:text-zinc-500">
                ({lastPickSummary.modeName})
              </span>
            </span>
          ) : (
            <span className="truncate text-zinc-500 dark:text-zinc-400">
              No picks yet
            </span>
          )}

          <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <span>{isExpanded ? "Hide" : "Show"}</span>
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
        </button>
      </div>
    </>
  );
}
```
