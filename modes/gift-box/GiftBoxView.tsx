// modes/gift-box/GiftBoxView.tsx — Gift Box mode view with drama-scaled unboxing pacing and Skip support
"use client";

import { RotateCcw } from "lucide-react";
import { useCallback } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { GiftBoxComfortableStage } from "./GiftBoxComfortableStage";
import { GiftBoxDenseGrid } from "./GiftBoxDenseGrid";
import { GiftBoxOddsList } from "./GiftBoxOddsList";
import { useGiftBox } from "./useGiftBox";

export function GiftBoxView({
  pool,
  isRecording,
  densityTier,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps) {
  const { triggerCelebration } = useCelebration();

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      triggerCelebration();
      await onPickComplete(result);
    },
    [onPickComplete, triggerCelebration]
  );

  const {
    boxes,
    round,
    phase,
    activeSlotId,
    lastResult,
    probabilitiesByItemId,
    tiersByItemId,
    phaseDurations,
    prefersReducedMotion,
    handleSelectBox,
    handleResetBoxes,
    skipOpen,
  } = useGiftBox({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const winningTier = winningItem
    ? (tiersByItemId[winningItem.id] ?? null)
    : null;
  const isDenseLayout = densityTier !== "comfortable";
  const isBusy =
    phase === "shaking" ||
    phase === "pre-pop" ||
    phase === "opening" ||
    phase === "rising" ||
    phase === "beat";
  const { markSkipped } = useModePacingAudio("gift-box", isBusy, {
    skipTickCues: false,
  });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipOpen();
  }, [markSkipped, skipOpen]);

  return (
    <div
      className={
        isDenseLayout ? "flex min-h-0 flex-1 flex-col" : "flex flex-col"
      }
    >
      <ModeTopBarControls
        onPrimaryAction={handleResetBoxes}
        primaryDisabled={pool.items.length < 2 || isBusy || isRecording}
        isRunning={isBusy}
        onSkip={handleSkip}
      >
        <button
          type="button"
          onClick={handleResetBoxes}
          disabled={pool.items.length < 2 || isBusy || isRecording}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{phase === "opened" ? "Reseal boxes" : "Shuffle boxes"}</span>
        </button>
      </ModeTopBarControls>

      {isDenseLayout ? (
        <GiftBoxDenseGrid
          boxes={boxes}
          round={round}
          phase={phase}
          activeSlotId={activeSlotId}
          phaseDurations={phaseDurations}
          winningItem={winningItem}
          winningTier={winningTier}
          lastResult={lastResult}
          isRecording={isRecording}
          prefersReducedMotion={prefersReducedMotion}
          onSelect={handleSelectBox}
        />
      ) : (
        <GiftBoxComfortableStage
          boxes={boxes}
          round={round}
          phase={phase}
          activeSlotId={activeSlotId}
          probabilitiesByItemId={probabilitiesByItemId}
          tiersByItemId={tiersByItemId}
          phaseDurations={phaseDurations}
          winningItem={winningItem}
          winningTier={winningTier}
          lastResult={lastResult}
          isRecording={isRecording}
          prefersReducedMotion={prefersReducedMotion}
          onSelect={handleSelectBox}
        />
      )}

      <GiftBoxOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        tiersByItemId={tiersByItemId}
        isOpened={phase === "opened"}
        winningItemId={winningItem?.id ?? null}
        densityTier={densityTier}
      />
    </div>
  );
}
