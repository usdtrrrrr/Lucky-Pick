// modes/duck-race/DuckRaceView.tsx — Open pond Duck Race view with dynamic camera, race clock, minimap, podium, and audio celebration
"use client";

import { useCallback } from "react";
import { useCelebration, useModePacingAudio } from "@/hooks";
import { getArtDetailLevel } from "@/lib/art";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { DuckLeaderboardSidebar } from "./DuckLeaderboardSidebar";
import { DuckOpenPond } from "./DuckOpenPond";
import { DuckPhotoFinishBanner } from "./DuckPhotoFinishBanner";
import { DuckRaceHeader } from "./DuckRaceHeader";
import { DuckRaceOddsList } from "./DuckRaceOddsList";
import { DuckTopThreePodium } from "./DuckTopThreePodium";
import { useDuckRace } from "./useDuckRace";

export function DuckRaceView({
  pool,
  isRecording,
  densityTier,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps) {
  const {
    triggerTick,
    triggerDuckQuack,
    triggerWaterSplash,
    triggerCelebration,
  } = useCelebration();

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      triggerCelebration();
      await onPickComplete(result);
    },
    [onPickComplete, triggerCelebration]
  );

  const {
    phase,
    countdown,
    lanes,
    positionsByItemId,
    yByItemId,
    speedsByItemId,
    bumpingByItemId,
    elapsedMs,
    leaderId,
    rankings,
    activeCommentary,
    isSlowMotion,
    isPhotoFinish,
    probabilitiesByItemId,
    lastResult,
    runnerUpItem,
    finishGapSeconds,
    leadChangesCount,
    prefersReducedMotion,
    startRace,
    skipRace,
  } = useDuckRace({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
    onQuack: triggerDuckQuack,
    onSplash: triggerWaterSplash,
  });

  const winningItemId = lastResult?.selectedItems[0]?.id ?? null;
  const isActiveRun =
    phase === "countdown" ||
    phase === "racing" ||
    phase === "photo-finish" ||
    phase === "reveal-beat";
  const { markSkipped } = useModePacingAudio("duck-race", isActiveRun, {
    skipTickCues: true,
  });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipRace();
  }, [markSkipped, skipRace]);

  const isBusy = isActiveRun || isRecording;
  const showSidebar = lanes.length > 6;
  const detail = getArtDetailLevel(densityTier);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DuckRaceHeader
        itemCount={pool.items.length}
        phase={phase}
        countdown={countdown}
        isSlowMotion={isSlowMotion}
        isBusy={isBusy}
        isRunning={isActiveRun && !isRecording}
        lastResult={lastResult}
        onStartRace={startRace}
        onSkip={handleSkip}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden bg-transparent px-4 py-3 sm:px-5">
        <div className="shrink-0">
          <DuckPhotoFinishBanner
            phase={phase}
            activeCommentary={activeCommentary}
            isSlowMotion={isSlowMotion}
            isPhotoFinish={isPhotoFinish}
            lastResult={lastResult}
            runnerUpItem={runnerUpItem}
            finishGapSeconds={finishGapSeconds}
            leadChangesCount={leadChangesCount}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
          <DuckOpenPond
            lanes={lanes}
            positionsByItemId={positionsByItemId}
            yByItemId={yByItemId}
            speedsByItemId={speedsByItemId}
            bumpingByItemId={bumpingByItemId}
            elapsedMs={elapsedMs}
            leaderId={leaderId}
            phase={phase}
            countdown={countdown}
            isSlowMotion={isSlowMotion}
            isPhotoFinish={isPhotoFinish}
            winningItemId={winningItemId}
            detail={detail}
            prefersReducedMotion={prefersReducedMotion}
          />

          {showSidebar ? (
            <DuckLeaderboardSidebar
              lanes={lanes}
              rankings={rankings}
              positionsByItemId={positionsByItemId}
              phase={phase}
              winningItemId={winningItemId}
            />
          ) : null}
        </div>

        {phase === "finished" ? (
          <div className="shrink-0">
            <DuckTopThreePodium rankings={rankings} />
          </div>
        ) : null}
      </div>

      <DuckRaceOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        isFinished={phase === "finished"}
        winningItemId={winningItemId}
        densityTier={densityTier}
      />
    </div>
  );
}
