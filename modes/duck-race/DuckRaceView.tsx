// modes/duck-race/DuckRaceView.tsx — Duck Race mode view supporting all pool items in comfortable or dense thin-lane mode
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCelebration, useModePacingAudio } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { DuckDenseTrack } from "./DuckDenseTrack";
import { DuckPhotoFinishBanner } from "./DuckPhotoFinishBanner";
import { DuckRaceHeader } from "./DuckRaceHeader";
import { DuckRaceOddsList } from "./DuckRaceOddsList";
import { DuckTopThreePodium } from "./DuckTopThreePodium";
import { DuckTrackLane } from "./DuckTrackLane";
import { useDuckRace } from "./useDuckRace";

export function DuckRaceView({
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
    phase,
    countdown,
    lanes,
    positionsByItemId,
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
  });

  const lanesContainerRef = useRef<HTMLDivElement | null>(null);
  const [trackTravelPx, setTrackTravelPx] = useState(260);
  const isDenseLayout = densityTier !== "comfortable";

  useEffect(() => {
    if (isDenseLayout) return;
    const el = lanesContainerRef.current;
    if (!el || typeof ResizeObserver === "undefined") {
      return;
    }

    const measure = () => {
      const width = el.clientWidth;
      const labelColWidth = width >= 640 ? 184 : 132;
      const availableWaterPx = Math.max(120, width - labelColWidth - 78);
      setTrackTravelPx(availableWaterPx);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isDenseLayout, lanes.length]);

  const rankByItemId = useMemo(() => {
    const map = new Map<string, number>();
    rankings.forEach((lane, idx) => map.set(lane.item.id, idx));
    return map;
  }, [rankings]);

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

  return (
    <div
      className={
        isDenseLayout ? "flex min-h-0 flex-1 flex-col" : "flex flex-col"
      }
    >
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

      <div
        className={`flex flex-col bg-transparent px-5 ${
          isDenseLayout
            ? "min-h-0 flex-1 gap-3 overflow-hidden py-3"
            : "gap-4 py-6"
        }`}
      >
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

        {isDenseLayout ? (
          <DuckDenseTrack
            lanes={lanes}
            densityTier={densityTier}
            positionsByItemId={positionsByItemId}
            leaderId={leaderId}
            rankings={rankings}
            phase={phase}
            countdown={countdown}
            isPhotoFinish={isPhotoFinish}
            winningItemId={winningItemId}
            prefersReducedMotion={prefersReducedMotion}
          />
        ) : (
          <div className="relative" ref={lanesContainerRef}>
            <motion.div
              animate={{
                scale: isPhotoFinish && !prefersReducedMotion ? 1.035 : 1,
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2 will-change-transform origin-right"
            >
              {lanes.map((lane) => (
                <DuckTrackLane
                  key={lane.item.id}
                  lane={lane}
                  progress={positionsByItemId[lane.item.id] ?? 0}
                  trackTravelPx={trackTravelPx}
                  isLeader={leaderId === lane.item.id}
                  isWinner={
                    phase === "finished" && winningItemId === lane.item.id
                  }
                  isRacing={phase === "racing"}
                  isFinished={phase === "finished"}
                  rankIndex={rankByItemId.get(lane.item.id) ?? 0}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </motion.div>

            <AnimatePresence>
              {phase === "countdown" && countdown !== null ? (
                <motion.div
                  key={`countdown-${countdown}`}
                  initial={{ opacity: 0, scale: 0.72 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.18 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-zinc-950/20 backdrop-blur-[1px]"
                >
                  <span
                    className={`flex h-20 w-20 items-center justify-center rounded-full border font-mono font-bold tabular-nums shadow-sm ${
                      countdown === "GO"
                        ? "border-emerald-400 bg-emerald-500 text-2xl tracking-wider text-zinc-950"
                        : "border-zinc-200 bg-white text-4xl text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                    }`}
                  >
                    {countdown === "GO" ? "GO!" : countdown}
                  </span>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )}

        {phase === "finished" && !isDenseLayout ? (
          <DuckTopThreePodium rankings={rankings} />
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
