// modes/slot-machine/SlotMachineView.tsx — Casino cabinet slot machine view keeping weighted reel draw logic
"use client";

import { Play, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { useCelebration } from "@/hooks";
import { getArtDetailLevel } from "@/lib/art";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { getSlotItemWeight, SLOT_REEL_COUNT } from "./slot-machine.logic";
import { SlotCabinetFrame } from "./SlotCabinetFrame";
import { SlotMachineOddsList } from "./SlotMachineOddsList";
import { useSlotMachine } from "./useSlotMachine";

export function SlotMachineView({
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
    spinRound,
    phase,
    reels,
    settledReels,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    prefersReducedMotion,
    leverPulled,
    handlePullLever,
    handleReelComplete,
  } = useSlotMachine({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const settledCount = settledReels.filter(Boolean).length;
  const prevSettledRef = useRef(0);
  const isDisabled = pool.items.length < 2 || phase === "spinning" || isRecording;
  const detail = getArtDetailLevel(densityTier);

  useEffect(() => {
    if (phase !== "spinning" || prefersReducedMotion) {
      prevSettledRef.current = 0;
      return;
    }

    const intervalId = setInterval(() => {
      triggerTick();
    }, 115);

    return () => {
      clearInterval(intervalId);
    };
  }, [phase, prefersReducedMotion, triggerTick]);

  useEffect(() => {
    if (phase === "spinning" && !prefersReducedMotion && settledCount > prevSettledRef.current) {
      triggerTick();
    }
    prevSettledRef.current = settledCount;
  }, [phase, prefersReducedMotion, settledCount, triggerTick]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2.5 sm:px-5 dark:border-zinc-800">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-950 sm:text-base dark:text-zinc-50">
            {pool.name}
          </h2>
          <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            Slot Machine · {SLOT_REEL_COUNT} reels · Wt {formatWeight(totalWeight)}
          </span>
        </div>

        <button
          type="button"
          onClick={handlePullLever}
          disabled={isDisabled}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "spinning"
              ? "Spinning..."
              : lastResult
                ? "Spin again"
                : "Pull lever"}
          </span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-hidden border-b border-zinc-200 bg-zinc-50/70 px-4 py-4 sm:px-5 dark:border-zinc-800 dark:bg-zinc-950/40">
        <SlotCabinetFrame
          reels={reels}
          spinRound={spinRound}
          phase={phase}
          settledReels={settledReels}
          leverPulled={leverPulled}
          isDisabled={isDisabled}
          detail={detail}
          prefersReducedMotion={prefersReducedMotion}
          wonLabel={winningItem?.label ?? null}
          onPullLever={handlePullLever}
          onReelComplete={handleReelComplete}
        />

        <div className="min-h-[48px] shrink-0 text-center">
          <AnimatePresence mode="wait">
            {phase === "spinning" ? (
              <motion.div
                key="slot-spinning"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-0.5"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Reels locking ({settledCount}/{SLOT_REEL_COUNT})
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Each drum locks sequentially onto the weighted winner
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
                  All three reels matched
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
                  Pull the lever to spin the casino drums
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <SlotMachineOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        isRevealed={phase === "revealed"}
        winningItemId={winningItem?.id ?? null}
        densityTier={densityTier}
      />
    </div>
  );
}
