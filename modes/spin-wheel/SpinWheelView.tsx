// modes/spin-wheel/SpinWheelView.tsx — Stage-fitted spin wheel view with live pointer readout in compact/dense tiers
"use client";

import { Disc3, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useState } from "react";
import { useCelebration, useElementSize } from "@/hooks";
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
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { triggerTick, triggerCelebration } = useCelebration();
  const [tickSeq, setTickSeq] = useState(0);
  const { ref: stageRef, width: stageW, height: stageH } =
    useElementSize<HTMLDivElement>(640, 400);

  const handleWheelTick = useCallback(() => {
    triggerTick();
    setTickSeq((prev) => prev + 1);
  }, [triggerTick]);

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
    rotationMotion,
    pointerSlice,
    isSpinning,
    lastResult,
    handleSpin,
  } = useSpinWheel({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: handleWheelTick,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const isDenseWheel = densityTier !== "comfortable";
  const verticalReserve = isDenseWheel ? 136 : 96;
  const maxWheelSize = Math.min(stageW - 32, stageH - verticalReserve);
  const wheelSizePx = Math.max(196, Math.min(340, Math.floor(maxWheelSize)));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2.5 sm:px-5 dark:border-zinc-800">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-950 sm:text-base dark:text-zinc-50">
            {pool.name}
          </h2>
          <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            Spin Wheel · {pool.items.length} slices · Wt {formatWeight(totalWeight)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={pool.items.length < 2 || isSpinning || isRecording}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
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

      <div
        ref={stageRef}
        className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-hidden border-b border-zinc-200 bg-zinc-50/70 px-4 py-3 sm:px-5 sm:py-4 dark:border-zinc-800 dark:bg-zinc-950/40"
      >
        {isDenseWheel ? (
          <div
            aria-live="polite"
            className="flex min-h-[54px] w-full max-w-md shrink-0 flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              {pointerSlice ? (
                <svg
                  width="9"
                  height="9"
                  viewBox="0 0 10 10"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect width="10" height="10" rx="2" className={pointerSlice.fillClass} />
                </svg>
              ) : null}
              <span>
                {isSpinning
                  ? `Under pointer · #${(pointerSlice?.index ?? 0) + 1}`
                  : winningItem
                    ? `Winner · #${(pointerSlice?.index ?? 0) + 1}`
                    : `At pointer · #${(pointerSlice?.index ?? 0) + 1}`}
              </span>
            </div>
            <p className="max-w-full truncate text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
              {pointerSlice?.item.label ?? "Ready"}
            </p>
          </div>
        ) : null}

        <SpinWheelSvg
          slices={slices}
          rotationMotion={rotationMotion}
          wheelSizePx={wheelSizePx}
          hideSliceLabels={isDenseWheel}
          winningItemId={isSpinning ? null : (winningItem?.id ?? null)}
          tickSeq={tickSeq}
          isSpinning={isSpinning}
          prefersReducedMotion={prefersReducedMotion}
        />

        <div className="min-h-[42px] shrink-0 text-center">
          <AnimatePresence mode="wait">
            {isSpinning ? (
              <motion.div
                key="spinning-label"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-0.5"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Wheel in motion
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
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
                className="space-y-0.5"
              >
                {!isDenseWheel ? (
                  <>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Landed under pointer
                    </p>
                    <p className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                      {winningItem.label}
                    </p>
                  </>
                ) : null}
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getSpinItemWeight(winningItem))} ·{" "}
                  {((lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100).toFixed(1)}% slice share
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="wheel-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-0.5"
              >
                <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Ready to spin — slice angles scale with item weight.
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
