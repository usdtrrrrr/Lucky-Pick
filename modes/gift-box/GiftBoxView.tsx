// modes/gift-box/GiftBoxView.tsx — Gift Box mode view switching between comfortable boxes and dense self-fitting grid
"use client";

import { RotateCcw } from "lucide-react";
import { useCallback } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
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
    totalWeight,
    probabilitiesByItemId,
    tiersByItemId,
    prefersReducedMotion,
    handleSelectBox,
    handleShakeComplete,
    handleRevealComplete,
    handleResetBoxes,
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

  return (
    <div
      className={
        isDenseLayout ? "flex min-h-0 flex-1 flex-col" : "flex flex-col"
      }
    >
      <div
        className={`flex shrink-0 flex-col gap-3 border-b border-zinc-200 px-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 ${
          isDenseLayout ? "py-2.5" : "py-4"
        }`}
      >
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Gift Box</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {boxes.length} boxes
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetBoxes}
          disabled={
            pool.items.length < 2 ||
            phase === "shaking" ||
            phase === "opening" ||
            isRecording
          }
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{phase === "opened" ? "Reseal boxes" : "Shuffle boxes"}</span>
        </button>
      </div>

      {isDenseLayout ? (
        <GiftBoxDenseGrid
          boxes={boxes}
          round={round}
          phase={phase}
          activeSlotId={activeSlotId}
          winningItem={winningItem}
          winningTier={winningTier}
          lastResult={lastResult}
          isRecording={isRecording}
          prefersReducedMotion={prefersReducedMotion}
          onSelect={handleSelectBox}
          onShakeComplete={handleShakeComplete}
          onRevealComplete={handleRevealComplete}
        />
      ) : (
        <GiftBoxComfortableStage
          boxes={boxes}
          round={round}
          phase={phase}
          activeSlotId={activeSlotId}
          probabilitiesByItemId={probabilitiesByItemId}
          tiersByItemId={tiersByItemId}
          winningItem={winningItem}
          winningTier={winningTier}
          lastResult={lastResult}
          isRecording={isRecording}
          prefersReducedMotion={prefersReducedMotion}
          onSelect={handleSelectBox}
          onShakeComplete={handleShakeComplete}
          onRevealComplete={handleRevealComplete}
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
