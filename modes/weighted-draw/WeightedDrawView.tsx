// modes/weighted-draw/WeightedDrawView.tsx — Weighted Draw (Lottery Blower) view with drama-scaled pacing and Skip support
"use client";

import { Dices, RotateCcw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
import { getArtDetailLevel } from "@/lib/art";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useWeightedDraw } from "./useWeightedDraw";
import { WeightedDrawOddsList } from "./WeightedDrawOddsList";
import { WeightedDrawResultStage } from "./WeightedDrawResultStage";

export function WeightedDrawView({
  pool,
  isRecording,
  densityTier,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { triggerCelebration } = useCelebration();
  const detail = getArtDetailLevel(densityTier);
  const startedTimelineRef = useRef(false);

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      const timelinePlayedWin = startedTimelineRef.current;
      startedTimelineRef.current = false;
      triggerCelebration({ playSound: !timelinePlayedWin });
      await onPickComplete(result);
    },
    [onPickComplete, triggerCelebration]
  );

  const {
    probabilitiesByItemId,
    maxDrawCount,
    clampedDrawCount,
    allowDuplicates,
    phase,
    isRolling,
    phaseDurations,
    previewLabel,
    lastResult,
    selectedIds,
    setDrawCount,
    setAllowDuplicates,
    handleRunDraw,
    skipDraw,
  } = useWeightedDraw({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
  });

  const { markSkipped } = useModePacingAudio("weighted-draw", isRolling, {
    skipTickCues: false,
    includeRevealWin: true,
  });

  useEffect(() => {
    if (isRolling) {
      startedTimelineRef.current = true;
    }
  }, [isRolling]);

  const handleSkip = useCallback(() => {
    startedTimelineRef.current = false;
    markSkipped();
    skipDraw();
  }, [markSkipped, skipDraw]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ModeTopBarControls
        onPrimaryAction={handleRunDraw}
        primaryDisabled={pool.items.length === 0 || isRolling || isRecording}
        isRunning={isRolling}
        onSkip={handleSkip}
      >
        <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          <span className="whitespace-nowrap">Draw</span>
          <select
            value={clampedDrawCount}
            onChange={(event) => setDrawCount(Number(event.target.value))}
            disabled={isRolling || pool.items.length === 0}
            aria-label="Number of items to draw"
            className="h-8 rounded-lg border border-zinc-300 bg-white px-2 font-mono text-xs tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
          >
            {Array.from({ length: maxDrawCount }, (_, index) => index + 1).map(
              (count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              )
            )}
          </select>
        </label>

        {clampedDrawCount > 1 ? (
          <label className="inline-flex items-center gap-1 text-xs text-zinc-600 whitespace-nowrap dark:text-zinc-400">
            <input
              type="checkbox"
              checked={allowDuplicates}
              onChange={(event) => setAllowDuplicates(event.target.checked)}
              disabled={isRolling}
              className="h-3.5 w-3.5 rounded border-zinc-300 accent-emerald-600 dark:border-zinc-700 dark:accent-emerald-400"
            />
            <span>Repeats</span>
          </label>
        ) : null}

        <button
          type="button"
          onClick={handleRunDraw}
          disabled={pool.items.length === 0 || isRolling || isRecording}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Dices className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "tube-rise"
              ? "Rising..."
              : isRolling
                ? "Drawing..."
                : lastResult
                  ? "Draw again"
                  : "Run draw"}
          </span>
        </button>
      </ModeTopBarControls>

      <WeightedDrawResultStage
        items={pool.items}
        phase={phase}
        isRolling={isRolling}
        phaseDurations={phaseDurations}
        previewLabel={previewLabel}
        lastResult={lastResult}
        detail={detail}
        prefersReducedMotion={prefersReducedMotion}
      />

      <WeightedDrawOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        selectedIds={selectedIds}
        densityTier={densityTier}
      />
    </div>
  );
}
