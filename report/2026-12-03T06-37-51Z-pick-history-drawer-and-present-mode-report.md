# Pick History Drawer & Present Mode Report

Timestamp (UTC): `2026-12-03T06-37-51Z`

## Summary
- Converted the `/pick` history section into a right-hand collapsible drawer (`modes/PickHistoryDrawer.tsx`), closed by default and toggled via the `History` button with count badge in `modes/PickTopBar.tsx`.
- Added Present Mode (`modes/usePresentMode.ts`, `Present` button in `PickTopBar.tsx`, and fullscreen/CSS-fallback stage in `modes/PickWorkspace.tsx`) which hides the app header, top bar, and drawer, scales typography up, keeps `SoundToggle` reachable, and exits on `Esc` or the small `Exit` button.
- Respected `prefers-reduced-motion` across drawer and workspace transitions.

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
✓ Running next.config.ts took 47ms
  Creating an optimized production build ...
✓ Compiled successfully in 450ms
  Running TypeScript ...
  Finished TypeScript in 3.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5)
  Generating static pages using 1 worker (2/5)
  Generating static pages using 1 worker (3/5)
✓ Generating static pages using 1 worker (5/5) in 404ms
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
  119 modes/PickHistoryDrawer.tsx
   81 modes/usePresentMode.ts
  176 modes/PickTopBar.tsx
  210 modes/PickWorkspace.tsx
  586 total
```

## Full Contents of `modes/PickHistoryDrawer.tsx`

```tsx
"use client";

import { History, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { PickRecord, Pool } from "@/types";
import { PickHistoryPanel } from "./PickHistoryPanel";

interface PickHistoryDrawerProps {
  isOpen: boolean;
  pool: Pool | null;
  records: PickRecord[];
  isLoading: boolean;
  onClose: () => void;
  onClearHistory: () => Promise<number>;
}

export function PickHistoryDrawer({
  isOpen,
  pool,
  records,
  isLoading,
  onClose,
  onClearHistory,
}: PickHistoryDrawerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Pick history drawer"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-zinc-950/35 backdrop-blur-[1px] dark:bg-black/55"
          />

          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2 min-w-0">
                <History
                  className="h-4 w-4 text-emerald-600 shrink-0 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h2 className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Pick History
                </h2>
                <span className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-xs tabular-nums text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {records.length}
                </span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close history drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {pool ? (
                <PickHistoryPanel
                  key={pool.id}
                  pool={pool}
                  records={records}
                  isLoading={isLoading}
                  onClearHistory={onClearHistory}
                />
              ) : (
                <div className="px-5 py-8 text-xs text-zinc-500 dark:text-zinc-400">
                  Select a saved list to inspect its pick history.
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
```
