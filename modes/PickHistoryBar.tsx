// modes/PickHistoryBar.tsx — Coin-tray strip edge tab and expanding upward history panel
"use client";

import { ChevronDown, ChevronUp, History } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Chip } from "@/components/ui/Chip";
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
            aria-label="Pick history coin tray panel"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute inset-x-0 bottom-8 z-30 flex max-h-[40%] flex-col overflow-hidden border-t-4 border-amber-500 bg-[#0d0f22] text-zinc-100 shadow-2xl backdrop-blur-md dark:border-amber-400 dark:bg-[#090a18]"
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
                <div className="px-5 py-6 text-xs text-zinc-400">
                  Select a saved list to inspect its pick history.
                </div>
              )}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* Coin-Tray Tab pinned at stage bottom edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={isExpanded}
          aria-label={`Toggle pick history coin tray (${records.length} items)`}
          className="pointer-events-auto inline-flex h-8 items-center gap-2 rounded-t-xl border-t-2 border-x-2 border-amber-500 bg-gradient-to-b from-[#1c1f38] to-[#0c0d1c] px-4 text-xs font-bold text-amber-300 shadow-lg transition-all hover:brightness-110 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <History className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
          <span className="font-pixel text-xs tracking-wider uppercase">COIN TRAY</span>
          <Chip variant="gold" size="sm">
            {records.length}
          </Chip>
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  );
}
