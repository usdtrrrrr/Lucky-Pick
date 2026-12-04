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
