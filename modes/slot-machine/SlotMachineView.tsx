// modes/slot-machine/SlotMachineView.tsx — Casino cabinet slot machine view keeping weighted reel draw logic
"use client";

import { Play, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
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
    isTeasingReel3,
    isSkipped,
    lastResult,
    probabilitiesByItemId,
    prefersReducedMotion,
    leverPulled,
    handlePullLever,
    skipSpin,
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
  const isBusy = phase === "spinning" || phase === "beat";
  const { markSkipped } = useModePacingAudio("slot-machine", isBusy, {
    skipTickCues: true,
  });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipSpin();
  }, [markSkipped, skipSpin]);

  const isDisabled = pool.items.length < 2 || isBusy || isRecording;
  const detail = getArtDetailLevel(densityTier);

  // Periodic ticks while reels spin; progressively slower during Reel 3 crawl, silent during reveal beat
  useEffect(() => {
    if (phase !== "spinning" || prefersReducedMotion) {
      return;
    }

    const intervalMs = isTeasingReel3 ? 210 : 115;
    const intervalId = setInterval(() => {
      triggerTick(
        isTeasingReel3
          ? { pitchScale: 1.08, volumeScale: 0.72 }
          : undefined
      );
    }, intervalMs);

    return () => {
      clearInterval(intervalId);
    };
  }, [isTeasingReel3, phase, prefersReducedMotion, triggerTick]);

  useEffect(() => {
    if (!isBusy) {
      prevSettledRef.current = 0;
      return;
    }
    if (!prefersReducedMotion && settledCount > prevSettledRef.current) {
      triggerTick({ pitchScale: 1.24, volumeScale: 0.92 });
    }
    prevSettledRef.current = settledCount;
  }, [isBusy, prefersReducedMotion, settledCount, triggerTick]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ModeTopBarControls
        onPrimaryAction={handlePullLever}
        primaryDisabled={isDisabled}
        isRunning={isBusy && !isRecording}
        onSkip={handleSkip}
      >
        <button
          type="button"
          onClick={handlePullLever}
          disabled={isDisabled}
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {isBusy
              ? "Spinning..."
              : lastResult
                ? "Spin again"
                : "Pull lever"}
          </span>
        </button>
      </ModeTopBarControls>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-hidden bg-transparent px-4 py-4 sm:px-5">
        <SlotCabinetFrame
          reels={reels}
          spinRound={spinRound}
          phase={phase}
          settledReels={settledReels}
          isTeasingReel3={isTeasingReel3}
          isSkipped={isSkipped}
          leverPulled={leverPulled}
          isDisabled={isDisabled}
          detail={detail}
          prefersReducedMotion={prefersReducedMotion}
          wonLabel={winningItem?.label ?? null}
          onPullLever={handlePullLever}
        />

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
                    ? "All reels locked..."
                    : isTeasingReel3
                      ? "First two match! Final drum crawling..."
                      : `Reels locking (${settledCount}/${SLOT_REEL_COUNT})`}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {phase === "beat"
                    ? "Holding for jackpot confirmation"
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
