"use client";

import { ArrowDown, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useMemo } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { getPlinkoItemWeight } from "./plinko.logic";
import { PlinkoBoard } from "./PlinkoBoard";
import { PlinkoOddsList } from "./PlinkoOddsList";
import { usePlinko } from "./usePlinko";

export function PlinkoView({
  pool,
  isRecording,
  densityTier,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps) {
  const { triggerTick, triggerCelebration } = useCelebration();

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      triggerCelebration();
      await onPickComplete(result);
    },
    [onPickComplete, triggerCelebration]
  );

  const {
    phase,
    slots,
    pegs,
    ballPos,
    trail,
    pegEffects,
    ballSquash,
    isSlowLastBounce,
    wasSampled,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    dropBall,
  } = usePlinko({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const activeSlotIds = useMemo(
    () => new Set(slots.map((s) => s.item.id)),
    [slots]
  );
  const winningItem = lastResult?.selectedItems[0] ?? null;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Plinko</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{slots.length} slots</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={dropBall}
          disabled={
            pool.items.length < 2 || phase === "dropping" || isRecording
          }
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "dropping"
              ? isSlowLastBounce
                ? "Final bounce..."
                : "Dropping..."
              : lastResult
                ? "Drop again"
                : "Drop ball"}
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-5 border-b border-zinc-200 bg-zinc-50/70 px-5 py-7 dark:border-zinc-800 dark:bg-zinc-950/40">
        <PlinkoBoard
          slots={slots}
          pegs={pegs}
          ballPos={ballPos}
          trail={trail}
          pegEffects={pegEffects}
          ballSquash={ballSquash}
          winningItemId={winningItem?.id ?? null}
          isLanded={phase === "landed"}
        />

        <div className="min-h-[60px] text-center">
          <AnimatePresence mode="wait">
            {phase === "dropping" ? (
              <motion.div
                key="plinko-dropping"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {isSlowLastBounce ? "Slow last bounce" : "Bouncing through pegs"}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Slot widths scale with weight; crypto draw decides the landing slot
                </p>
              </motion.div>
            ) : winningItem && lastResult ? (
              <motion.div
                key={lastResult.executedAt}
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Ball settled in slot
                </p>
                <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {winningItem.label}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getPlinkoItemWeight(winningItem))} ·{" "}
                  {(
                    (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) *
                    100
                  ).toFixed(1)}
                  % share
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="plinko-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Ready to drop
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Press Drop ball to release from the top peg and record the pick.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <PlinkoOddsList
        items={pool.items}
        activeSlotIds={activeSlotIds}
        probabilitiesByItemId={probabilitiesByItemId}
        isLanded={phase === "landed"}
        winningItemId={winningItem?.id ?? null}
        wasSampled={wasSampled}
        densityTier={densityTier}
      />
    </div>
  );
}
