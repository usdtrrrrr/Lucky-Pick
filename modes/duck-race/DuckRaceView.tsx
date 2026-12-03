"use client";

import { Play, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { DuckPhotoFinishBanner } from "./DuckPhotoFinishBanner";
import { DuckRaceOddsList } from "./DuckRaceOddsList";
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
    wasSampled,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    runnerUpItem,
    finishGapSeconds,
    leadChangesCount,
    prefersReducedMotion,
    startRace,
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

  useEffect(() => {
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
  }, [lanes.length]);

  const laneItemIds = useMemo(
    () => new Set(lanes.map((lane) => lane.item.id)),
    [lanes]
  );

  const rankByItemId = useMemo(() => {
    const map = new Map<string, number>();
    rankings.forEach((lane, idx) => map.set(lane.item.id, idx));
    return map;
  }, [rankings]);

  const winningItemId = lastResult?.selectedItems[0]?.id ?? null;
  const isBusy =
    phase === "countdown" ||
    phase === "racing" ||
    phase === "photo-finish" ||
    isRecording;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Duck Race</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {lanes.length} lanes
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={startRace}
          disabled={pool.items.length < 2 || isBusy}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "countdown"
              ? `Starting in ${countdown ?? 1}...`
              : phase === "racing"
                ? isSlowMotion
                  ? "Photo finish..."
                  : "Racing..."
                : phase === "photo-finish"
                  ? "Checking tape..."
                  : lastResult
                    ? "Race again"
                    : "Start race"}
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-4 border-b border-zinc-200 bg-zinc-50/70 px-5 py-6 dark:border-zinc-800 dark:bg-zinc-950/40">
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

        <div className="relative" ref={lanesContainerRef}>
          <motion.div
            animate={{
              scale: isPhotoFinish && !prefersReducedMotion ? 1.02 : 1,
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-2 will-change-transform"
          >
            {lanes.map((lane) => (
              <DuckTrackLane
                key={lane.item.id}
                lane={lane}
                progress={positionsByItemId[lane.item.id] ?? 0}
                trackTravelPx={trackTravelPx}
                isLeader={leaderId === lane.item.id}
                isWinner={phase === "finished" && winningItemId === lane.item.id}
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
                <span className="flex h-20 w-20 items-center justify-center rounded-full border border-zinc-200 bg-white font-mono text-4xl font-semibold tabular-nums text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50">
                  {countdown}
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <DuckRaceOddsList
        items={pool.items}
        laneItemIds={laneItemIds}
        probabilitiesByItemId={probabilitiesByItemId}
        isFinished={phase === "finished"}
        winningItemId={winningItemId}
        wasSampled={wasSampled}
        densityTier={densityTier}
      />
    </div>
  );
}
