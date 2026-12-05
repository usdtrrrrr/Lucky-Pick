// modes/team-splitter/TeamSplitterView.tsx — Team Splitter view with drama-scaled burst dealing, final-card pause, and Skip support
"use client";

import { RotateCcw, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import {
  TEAM_COUNT_MAX,
  TEAM_COUNT_MIN,
  TEAM_SPLITTER_MIN_ITEMS,
} from "./team-splitter.logic";
import { TeamColumnsGrid } from "./TeamColumnsGrid";
import { useTeamSplitter } from "./useTeamSplitter";

const TEAM_COUNTS = [2, 3, 4, 5, 6, 7, 8] as const;

export function TeamSplitterView({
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
    teamCount,
    setTeamCount,
    phase,
    teams,
    dealtCount,
    totalCards,
    lastResult,
    prefersReducedMotion,
    startSplit,
    skipSplit,
  } = useTeamSplitter({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const isAnimating =
    phase === "dealing" ||
    phase === "suspense" ||
    phase === "final-cards" ||
    phase === "beat";
  const { markSkipped } = useModePacingAudio("team-splitter", isAnimating, {
    skipTickCues: true,
  });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipSplit();
  }, [markSkipped, skipSplit]);

  const isBusy = isAnimating || isRecording;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ModeTopBarControls
        onPrimaryAction={startSplit}
        primaryDisabled={pool.items.length < TEAM_SPLITTER_MIN_ITEMS || isBusy}
        isRunning={isAnimating}
        onSkip={handleSkip}
      >
        <button
          type="button"
          onClick={startSplit}
          disabled={pool.items.length < TEAM_SPLITTER_MIN_ITEMS || isBusy}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "suspense"
              ? "Final pause..."
              : phase === "final-cards" || phase === "beat"
                ? `Finalizing (${dealtCount}/${totalCards})...`
                : phase === "dealing"
                  ? `Dealing (${dealtCount}/${totalCards})...`
                  : lastResult
                    ? "Reshuffle teams"
                    : "Split teams"}
          </span>
        </button>
      </ModeTopBarControls>

      <div
        data-density={densityTier}
        className={`flex flex-col bg-transparent px-5 ${
          densityTier === "dense" ? "gap-3.5 py-4" : "gap-5 py-6"
        }`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Teams ({TEAM_COUNT_MIN}–{TEAM_COUNT_MAX})
            </span>
            <div className="inline-flex items-center gap-1 rounded-lg border border-rose-300/60 arcade-floor p-1 dark:border-amber-400/30">
              {TEAM_COUNTS.map((count) => {
                const active = teamCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    disabled={isBusy}
                    aria-pressed={active}
                    onClick={() => setTeamCount(count)}
                    className={`h-7 min-w-[28px] rounded-md px-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? "bg-rose-600 text-white shadow-xs dark:bg-amber-400 dark:text-zinc-950"
                        : "text-zinc-700 hover:bg-rose-200/50 dark:text-zinc-200 dark:hover:bg-amber-400/15"
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Item weights are ignored — equal random shuffle for every member.
          </p>
        </div>

        <TeamColumnsGrid
          teams={teams}
          phase={phase}
          densityTier={densityTier}
          dealtCount={dealtCount}
          totalCards={totalCards}
          prefersReducedMotion={prefersReducedMotion}
        />

        <div className="min-h-[44px] text-center">
          <AnimatePresence mode="wait">
            {isAnimating ? (
              <motion.p
                key={`ts-${phase}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
              >
                {phase === "suspense"
                  ? "Hold before dealing each team's last card..."
                  : phase === "final-cards"
                    ? `Dealing final cards (${dealtCount}/${totalCards})...`
                    : phase === "beat"
                      ? "Locking rosters..."
                      : `Dealing card ${dealtCount} of ${totalCards}`}
              </motion.p>
            ) : phase === "complete" && lastResult ? (
              <motion.p
                key={lastResult.executedAt}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
              >
                Balanced split complete — {teamCount} teams recorded to pick
                history
              </motion.p>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Choose {TEAM_COUNT_MIN} to {TEAM_COUNT_MAX} teams and press Split
                teams for a crypto Fisher-Yates deal.
              </p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
