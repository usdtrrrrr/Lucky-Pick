"use client";

import { Camera, Flag, Radio } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult, PoolItem } from "@/types";
import {
  getDuckItemWeight,
  type RaceCommentaryEvent,
} from "./duck-race.logic";

interface DuckPhotoFinishBannerProps {
  phase: "ready" | "countdown" | "racing" | "photo-finish" | "finished";
  activeCommentary: RaceCommentaryEvent | null;
  isSlowMotion: boolean;
  isPhotoFinish: boolean;
  lastResult: ModePickResult | null;
  runnerUpItem: PoolItem | null;
  finishGapSeconds: number | null;
  leadChangesCount: number;
  prefersReducedMotion: boolean;
}

export function DuckPhotoFinishBanner({
  phase,
  activeCommentary,
  isSlowMotion,
  isPhotoFinish,
  lastResult,
  runnerUpItem,
  finishGapSeconds,
  leadChangesCount,
  prefersReducedMotion,
}: DuckPhotoFinishBannerProps) {
  const winningItem = lastResult?.selectedItems[0] ?? null;
  const showPhotoFinishCard =
    (isPhotoFinish || phase === "finished") &&
    runnerUpItem !== null &&
    finishGapSeconds !== null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex min-w-0 items-start gap-2.5">
          <Radio
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCommentary?.headline ?? phase}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -3 }}
              transition={{ duration: 0.16 }}
              className="min-w-0"
            >
              <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {activeCommentary?.headline ??
                  (phase === "countdown"
                    ? "Ducks lined up at the starting gate"
                    : "Pond ready for race start")}
              </p>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                {activeCommentary?.detail ??
                  "Weighted crypto draw picks the winner before scripting overtakes and lead changes."}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium shrink-0">
          {isSlowMotion ? (
            <span className="text-amber-700 dark:text-amber-400">
              Slow motion · Final stretch
            </span>
          ) : isPhotoFinish ? (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Photo finish zoom</span>
            </span>
          ) : phase === "finished" && leadChangesCount > 0 ? (
            <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              {leadChangesCount} lead changes
            </span>
          ) : null}
        </div>
      </div>

      {showPhotoFinishCard ? (
        <motion.div
          key={`photo-${winningItem?.id ?? "pending"}-${phase}`}
          initial={
            prefersReducedMotion ? false : { opacity: 0, scale: 1.07 }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.48, ease: [0.16, 1, 0.3, 1] }
          }
          className="rounded-xl border border-emerald-600/40 bg-white px-4 py-3.5 dark:border-emerald-400/40 dark:bg-zinc-900"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isPhotoFinish ? "Reviewing photo finish" : "Official photo finish"}
                </span>
              </p>
              {winningItem && lastResult ? (
                <>
                  <p className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {winningItem.label}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    Beat {runnerUpItem.label} by +{finishGapSeconds.toFixed(2)}s ·
                    Weight {formatWeight(getDuckItemWeight(winningItem))} ·{" "}
                    {(
                      (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) *
                      100
                    ).toFixed(1)}
                    % odds
                  </p>
                </>
              ) : (
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Locking finish-line tape gap (+{finishGapSeconds.toFixed(2)}s
                  over {runnerUpItem.label})...
                </p>
              )}
            </div>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
