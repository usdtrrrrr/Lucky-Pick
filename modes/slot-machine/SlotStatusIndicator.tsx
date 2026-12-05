// modes/slot-machine/SlotStatusIndicator.tsx — Animated status message and winner announcement for casino slot machine
"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult, PoolItem } from "@/types";
import { getSlotItemWeight, SLOT_REEL_COUNT } from "./slot-probability.logic";
import type { SlotMachinePhase } from "./useSlotMachine";

interface SlotStatusIndicatorProps {
  phase: SlotMachinePhase;
  isTeasingReel3: boolean;
  settledCount: number;
  winningItem: PoolItem | null;
  lastResult: ModePickResult | null;
  isSplitMode?: boolean;
}

export function SlotStatusIndicator({
  phase,
  isTeasingReel3,
  settledCount,
  winningItem,
  lastResult,
  isSplitMode = false,
}: SlotStatusIndicatorProps) {
  const isBusy = phase === "spinning" || phase === "beat";

  return (
    <div className="min-h-[48px] shrink-0 text-center">
      <AnimatePresence mode="wait">
        {isBusy ? (
          <motion.div
            key={`slot-${phase}-${isTeasingReel3 ? "tease" : "spin"}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="space-y-0.5"
          >
            <p
              className={`text-xs font-medium ${
                isTeasingReel3
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-emerald-700 dark:text-emerald-400"
              }`}
            >
              {phase === "beat"
                ? isSplitMode
                  ? "Họ và tên đệm đã khớp! Ghép tên..."
                  : "All reels locked..."
                : isTeasingReel3
                  ? "First two match! Final drum crawling..."
                  : `Reels locking (${settledCount}/${SLOT_REEL_COUNT})`}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {phase === "beat"
                ? isSplitMode
                  ? "Jackpot 3 cuộn: Họ, Tên đệm, Tên hoàn chỉnh"
                  : "Holding for jackpot confirmation"
                : isSplitMode
                  ? "Cuộn Họ -> Tên đệm -> Tên dừng theo thứ tự"
                  : "Each drum locks sequentially onto the weighted winner"}
            </p>
          </motion.div>
        ) : winningItem && lastResult ? (
          <motion.div
            key={lastResult.executedAt}
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-0.5"
          >
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {isSplitMode ? "Ghép thành công 3 cuộn Họ & Tên" : "All three reels matched"}
            </p>
            <p className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
              {winningItem.label}
            </p>
            <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              Weight {formatWeight(getSlotItemWeight(winningItem))} ·{" "}
              {((lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100).toFixed(1)}% base odds
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="slot-ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="space-y-0.5"
          >
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {isSplitMode
                ? "Gạt cần để quay 3 cuộn Họ, Tên đệm, Tên"
                : "Pull the lever to spin the casino drums"}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
