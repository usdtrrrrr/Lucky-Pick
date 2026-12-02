"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import { getItemWeight } from "./weighted-draw.logic";

interface WeightedDrawResultStageProps {
  isRolling: boolean;
  previewLabel: string | null;
  lastResult: ModePickResult | null;
}

export function WeightedDrawResultStage({
  isRolling,
  previewLabel,
  lastResult,
}: WeightedDrawResultStageProps) {
  return (
    <div className="border-b border-zinc-200 bg-zinc-50/70 px-5 py-10 dark:border-zinc-800 dark:bg-zinc-950/40">
      <div className="mx-auto flex min-h-[124px] max-w-xl flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {isRolling ? (
            <motion.div
              key={`rolling-${previewLabel ?? "tick"}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.06 }}
              className="space-y-1.5"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Drawing from weighted pool
              </p>
              <p className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {previewLabel}
              </p>
            </motion.div>
          ) : lastResult ? (
            <motion.div
              key={lastResult.executedAt}
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full space-y-3"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {lastResult.selectedItems.length === 1
                  ? "Selected item"
                  : `Selected ${lastResult.selectedItems.length} items`}
              </p>

              <ul className="space-y-2" role="list">
                {lastResult.selectedItems.map((item, index) => {
                  const odds =
                    (lastResult.probabilitiesByItemId[item.id] ?? 0) * 100;
                  return (
                    <li
                      key={`${item.id}-${index}`}
                      className="flex flex-col items-center justify-center gap-1"
                    >
                      <span className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                        {item.label}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                        Weight {formatWeight(getItemWeight(item))} ·{" "}
                        {odds.toFixed(1)}% base odds
                      </span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          ) : (
            <motion.div
              key="ready-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="space-y-1.5"
            >
              <p className="text-base font-medium text-zinc-900 dark:text-zinc-100">
                Ready to draw
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Each item is selected proportionally to its weight, and every
                result is saved to pick history.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
