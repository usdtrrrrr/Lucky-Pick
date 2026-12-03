# Shared Result Modal and Session Exclusions Report

## Summary

Implemented a shared, accessible result modal (`components/pick/PickResultModal.tsx`) outside `modes/` along with `sessionStorage`-backed per-pool session exclusions (`lib/lists/session-exclusions.ts`). After any pick completes, `PickWorkspace` waits ~600 ms (or 100 ms under `prefers-reduced-motion`) before opening the modal inside the stage container (so it also works seamlessly inside Present mode). Team Splitter results display the grouped team grid and hide item-removal controls; Gift Box results display `rarityTier` metadata when present. Session exclusions filter the pool passed to modes and appear as an `"N excluded - Restore all"` chip in `PickTopBar`.

## File Line Counts

```text
  163 lib/lists/session-exclusions.ts
   96 components/pick/PickResultTeamGrid.tsx
   58 components/pick/useModalAccessibility.ts
  240 components/pick/PickResultModal.tsx
  119 modes/PickStageStates.tsx
   84 modes/usePresentMode.ts
  183 modes/usePickWorkspaceState.ts
  194 modes/PickTopBar.tsx
  232 modes/PickWorkspace.tsx
  175 modes/gift-box/gift-box.logic.ts
 1544 total
```

## Exclusion & Repository Verification Output

```text
PASS session-exclusions & repository delete verification: {
  poolAAfterExclude: [ 'Alice' ],
  poolBAfterExclude: [ '2', '3' ],
  poolAAfterRestoreCount: 3,
  repoRemainingAfterDelete: [ 'Item 2' ]
}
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

✓ Running next.config.ts took 48ms
  Creating an optimized production build ...
✓ Compiled successfully in 5.1s
  Running TypeScript ...
  Finished TypeScript in 7.4s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 466ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

## Full Modal Component (`components/pick/PickResultModal.tsx`)

```tsx
"use client";

import { Check, Copy, RotateCcw, Trash2, UserMinus, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import type { ModePickResult, Pool } from "@/types";
import {
  buildPickCopyText,
  parseTeamMetadata,
  PickDeleteConfirmBanner,
  PickResultTeamGrid,
} from "./PickResultTeamGrid";
import { useModalAccessibility } from "./useModalAccessibility";

interface PickResultModalProps {
  isOpen: boolean;
  result: ModePickResult | null;
  pool: Pool | null;
  onClose: () => void;
  onPickAgain: () => void;
  onRemoveAndPickAgain: (itemIds: string[]) => void;
  onRemoveFromList: (itemIds: string[]) => Promise<void>;
}

export function PickResultModal({
  isOpen,
  result,
  pool,
  onClose,
  onPickAgain,
  onRemoveAndPickAgain,
  onRemoveFromList,
}: PickResultModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const pickAgainBtnRef = useRef<HTMLButtonElement | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  const isTeamSplitter = result?.modeId === "team-splitter";
  const isRangePool = pool?.kind === "range";
  const teams = useMemo(() => parseTeamMetadata(result), [result]);
  const rarityTier =
    typeof result?.metadata?.rarityTier === "string"
      ? result.metadata.rarityTier
      : null;
  const selectedIds = useMemo(
    () => result?.selectedItems.map((item) => item.id) ?? [],
    [result]
  );

  const handleDismiss = useCallback(() => {
    setConfirmDelete(false);
    setCopied(false);
    onClose();
  }, [onClose]);

  useModalAccessibility({
    isOpen,
    dialogRef,
    initialFocusRef: pickAgainBtnRef,
    onDismiss: handleDismiss,
  });

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildPickCopyText(result, teams));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  }

  async function handleConfirmDelete() {
    if (selectedIds.length === 0 || isDeleting) return;
    setIsDeleting(true);
    try {
      await onRemoveFromList(selectedIds);
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && result ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={handleDismiss}
            aria-hidden="true"
            className="fixed inset-0 bg-zinc-950/45 backdrop-blur-[2px] dark:bg-black/65"
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pick-result-modal-title"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p
                  id="pick-result-modal-title"
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                >
                  {isTeamSplitter ? "Teams Ready" : "Pick Result"}
                </p>
                {pool ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {pool.name}
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close result modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="my-5">
              {isTeamSplitter && teams.length > 0 ? (
                <PickResultTeamGrid teams={teams} />
              ) : (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-5 py-6 text-center dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="text-3xl font-semibold tracking-tight text-zinc-950 break-words sm:text-4xl dark:text-zinc-50">
                    {result.selectedItems.map((item) => item.label).join(", ")}
                  </p>
                  {rarityTier ? (
                    <p className="mt-2 font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                      Rarity tier: {rarityTier}
                    </p>
                  ) : null}
                </div>
              )}
            </div>

            {confirmDelete ? (
              <PickDeleteConfirmBanner
                poolName={pool?.name ?? "list"}
                isDeleting={isDeleting}
                onConfirm={() => void handleConfirmDelete()}
                onCancel={() => setConfirmDelete(false)}
              />
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <button
                ref={pickAgainBtnRef}
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  onPickAgain();
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pick again</span>
              </button>

              {!isTeamSplitter ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    onRemoveAndPickAgain(selectedIds);
                  }}
                  disabled={selectedIds.length === 0}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-50 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove and pick again</span>
                </button>
              ) : null}

              {!isTeamSplitter && !isRangePool && !confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  disabled={selectedIds.length === 0}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-950 dark:text-rose-400 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove from list</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? "Copied" : "Copy result"}</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="ml-auto inline-flex h-9 items-center rounded-lg px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
```
