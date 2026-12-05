// modes/flip-card/FlipCardView.tsx — Flip Card mode view with showcase stage, wave flipDown, riffle shuffle, and Skip
"use client";

import { Eye, EyeOff, Shuffle } from "lucide-react";
import { useCallback } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { FlipCardComfortableStage } from "./FlipCardComfortableStage";
import { FlipCardDenseGrid } from "./FlipCardDenseGrid";
import { FlipCardOddsList } from "./FlipCardOddsList";
import { useFlipCard } from "./useFlipCard";

export function FlipCardView({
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
    cards,
    round,
    stage,
    phase,
    buttonLabel,
    activeSlotId,
    lastResult,
    probabilitiesByItemId,
    liftDurationMs,
    turnDurationMs,
    prefersReducedMotion,
    revealTheRest,
    isWaving,
    shufflePlan,
    setGridColumns,
    toggleRevealTheRest,
    handleSelectCard,
    handlePrimaryAction,
    skipFlip,
  } = useFlipCard({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const isDenseLayout = densityTier !== "comfortable";
  const isBusy =
    phase === "lifting" || phase === "edge-pause" || phase === "turning" || phase === "beat";
  const isStageBusy = stage === "flipDown" || stage === "shuffle";
  const { markSkipped } = useModePacingAudio("flip-card", isBusy, { skipTickCues: false });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipFlip();
  }, [markSkipped, skipFlip]);

  return (
    <div className={isDenseLayout ? "flex min-h-0 flex-1 flex-col" : "flex flex-col"}>
      <ModeTopBarControls
        onPrimaryAction={handlePrimaryAction}
        primaryDisabled={pool.items.length < 2 || isBusy || isRecording || isStageBusy}
        isRunning={isBusy || isWaving || isStageBusy}
        onSkip={handleSkip}
      >
        <button
          type="button"
          onClick={toggleRevealTheRest}
          aria-pressed={revealTheRest}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 ${
            revealTheRest
              ? "border-amber-400/70 bg-amber-400/15 text-amber-900 dark:border-amber-500/60 dark:bg-amber-400/15 dark:text-amber-200"
              : "border-zinc-300 bg-white/70 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300"
          }`}
        >
          {revealTheRest ? (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Reveal the rest</span>
        </button>

        <button
          type="button"
          onClick={handlePrimaryAction}
          disabled={pool.items.length < 2 || isBusy || isRecording || isStageBusy}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{buttonLabel}</span>
        </button>
      </ModeTopBarControls>

      {isDenseLayout ? (
        <FlipCardDenseGrid
          cards={cards}
          round={round}
          stage={stage}
          phase={phase}
          activeSlotId={activeSlotId}
          liftDurationMs={liftDurationMs}
          turnDurationMs={turnDurationMs}
          winningItem={winningItem}
          isRecording={isRecording}
          prefersReducedMotion={prefersReducedMotion}
          shufflePlan={shufflePlan}
          onGridColumnsChange={setGridColumns}
          onSelect={handleSelectCard}
        />
      ) : (
        <FlipCardComfortableStage
          cards={cards}
          round={round}
          stage={stage}
          phase={phase}
          activeSlotId={activeSlotId}
          probabilitiesByItemId={probabilitiesByItemId}
          liftDurationMs={liftDurationMs}
          turnDurationMs={turnDurationMs}
          isBusy={isBusy}
          isRecording={isRecording}
          prefersReducedMotion={prefersReducedMotion}
          shufflePlan={shufflePlan}
          onGridColumnsChange={setGridColumns}
          onSelect={handleSelectCard}
        />
      )}

      <FlipCardOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        isRevealed={stage === "revealed" && phase === "revealed"}
        winningItemId={winningItem?.id ?? null}
        densityTier={densityTier}
      />
    </div>
  );
}
