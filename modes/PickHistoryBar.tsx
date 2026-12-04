// modes/PickHistoryBar.tsx — Compact bottom-edge History tab showing pick count and expanding upward up to 40% stage height
"use client";

import { ChevronDown, ChevronUp, History } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { PickRecord, Pool } from "@/types";
import { PickHistoryPanel } from "./PickHistoryPanel";

interface PickHistoryBarProps {
  pool: Pool | null;
  records: PickRecord[];
  isLoading: boolean;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onClearHistory: () => Promise<number>;
}

export function PickHistoryBar({
  pool,
  records,
  isLoading,
  isExpanded,
  onToggleExpanded,
  onClearHistory,
}: PickHistoryBarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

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
            className="absolute inset-x-0 bottom-7 z-30 flex max-h-[40%] flex-col overflow-hidden border-t border-zinc-200 bg-white/95 shadow-lg backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-900/95"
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

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={isExpanded}
          aria-label={`Toggle pick history (${records.length})`}
          className="pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-t-lg border border-b-0 border-zinc-200 bg-white/95 px-3 text-xs font-medium text-zinc-700 shadow-xs backdrop-blur-xs transition-colors hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
        >
          <History
            className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>History</span>
          <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[11px] leading-none font-medium tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            {records.length}
          </span>
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  );
}
