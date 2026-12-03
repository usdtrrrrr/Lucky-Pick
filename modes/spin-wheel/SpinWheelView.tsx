"use client";

import { Disc3, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { getSpinItemWeight } from "./spin-wheel.logic";
import { SpinWheelSliceList } from "./SpinWheelSliceList";
import { SpinWheelSvg } from "./SpinWheelSvg";
import { useSpinWheel } from "./useSpinWheel";

export function SpinWheelView({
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
    slices,
    totalWeight,
    rotation,
    spinDuration,
    isSpinning,
    lastResult,
    handleSpin,
    settlePendingSpin,
  } = useSpinWheel({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Spin Wheel</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {pool.items.length} slices
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={pool.items.length < 2 || isSpinning || isRecording}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Disc3 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {isSpinning
              ? "Spinning..."
              : lastResult
                ? "Spin again"
                : "Spin wheel"}
          </span>
        </button>
      </div>

      <div className="flex flex-col items-center gap-6 border-b border-zinc-200 bg-zinc-50/70 px-5 py-8 dark:border-zinc-800 dark:bg-zinc-950/40">
        <SpinWheelSvg
          slices={slices}
          rotation={rotation}
          durationSeconds={spinDuration}
          winningItemId={isSpinning ? null : (winningItem?.id ?? null)}
          onSpinAnimationComplete={settlePendingSpin}
        />

        <div className="min-h-[60px] text-center">
          <AnimatePresence mode="wait">
            {isSpinning ? (
              <motion.div
                key="spinning-label"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Wheel in motion
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Target determined proportionally by slice weight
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
                  Landed under pointer
                </p>
                <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {winningItem.label}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getSpinItemWeight(winningItem))} ·{" "}
                  {(
                    (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) *
                    100
                  ).toFixed(1)}
                  % slice share
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="wheel-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Ready to spin
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Slice angles scale with each item&apos;s weight. Results save
                  to pick history.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <SpinWheelSliceList
        slices={slices}
        isSpinning={isSpinning}
        winningItemId={winningItem?.id ?? null}
        densityTier={densityTier}
      />
    </div>
  );
}
