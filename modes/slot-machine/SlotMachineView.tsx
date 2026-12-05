// modes/slot-machine/SlotMachineView.tsx — Casino cabinet slot machine view keeping weighted reel draw logic
"use client";

import { Play, RotateCcw, Split } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
import { getArtDetailLevel } from "@/lib/art";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { SlotCabinetFrame } from "./SlotCabinetFrame";
import { SlotMachineOddsList } from "./SlotMachineOddsList";
import { SlotStatusIndicator } from "./SlotStatusIndicator";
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
    isPersonName,
    splitMode,
    winnerParts,
    toggleSplitMode,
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
        {isPersonName ? (
          <button
            type="button"
            onClick={toggleSplitMode}
            disabled={isBusy}
            title={splitMode ? "Switch to whole names reel" : "Tách họ tên thành 3 cuộn: Họ, Tên đệm, Tên"}
            className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              splitMode
                ? "border-amber-400 bg-amber-500/20 text-amber-300 dark:border-amber-400 dark:bg-amber-400/20 dark:text-amber-200"
                : "border-zinc-600 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <Split className="h-3 w-3" aria-hidden="true" />
            <span>{splitMode ? "Tách họ tên" : "Nguyên tên"}</span>
          </button>
        ) : null}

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
          isSplitMode={splitMode}
          winnerParts={winnerParts}
          onPullLever={handlePullLever}
        />

        <SlotStatusIndicator
          phase={phase}
          isTeasingReel3={isTeasingReel3}
          settledCount={settledCount}
          winningItem={winningItem}
          lastResult={lastResult}
          isSplitMode={splitMode}
        />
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
