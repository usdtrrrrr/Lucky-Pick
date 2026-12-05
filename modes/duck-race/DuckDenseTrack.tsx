// modes/duck-race/DuckDenseTrack.tsx — Single or side-by-side twin-pond duck race lanes with live top-5 leaderboard
"use client";

import { Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import type { DensityTier } from "@/types";
import type { DuckLane } from "./duck-race.logic";
import {
  computeDenseDuckLaneLayout,
  splitLanesIntoPonds,
} from "./duck-pond-layout";
import { DuckPondColumn } from "./DuckPondColumn";
import type { CountdownStepValue } from "./duck-race-pacing";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckDenseTrackProps {
  lanes: DuckLane[];
  densityTier: DensityTier;
  positionsByItemId: Record<string, number>;
  leaderId: string | null;
  rankings: DuckLane[];
  phase: DuckRacePhase;
  countdown: CountdownStepValue | null;
  isPhotoFinish: boolean;
  winningItemId: string | null;
  prefersReducedMotion: boolean;
}

export function DuckDenseTrack({
  lanes,
  densityTier,
  positionsByItemId,
  leaderId,
  rankings,
  phase,
  countdown,
  isPhotoFinish,
  winningItemId,
  prefersReducedMotion,
}: DuckDenseTrackProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>(640, 360);

  const layout = useMemo(
    () => computeDenseDuckLaneLayout(lanes.length, height, densityTier, width),
    [densityTier, height, lanes.length, width]
  );

  const ponds = useMemo(
    () => splitLanesIntoPonds(lanes, layout.pondCount),
    [lanes, layout.pondCount]
  );

  const trackTravelPx = Math.max(40, layout.pondWidth - layout.duckWidth - 20);
  const topFive = useMemo(() => rankings.slice(0, 5), [rankings]);
  const winnerLane = useMemo(
    () => lanes.find((lane) => lane.item.id === winningItemId) ?? null,
    [lanes, winningItemId]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
      <div className="relative flex min-h-[220px] min-w-0 flex-1 flex-col overflow-hidden rounded-xl border-2 border-rose-300/70 arcade-floor p-2 dark:border-rose-900/50">
        <div
          ref={ref}
          className="relative flex min-h-0 w-full flex-1 flex-col justify-center overflow-hidden"
        >
          <motion.div
            animate={{
              scale: isPhotoFinish && !prefersReducedMotion ? 1.03 : 1,
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            data-pond-count={layout.pondCount}
            className={`grid w-full items-center will-change-transform ${
              layout.pondCount === 2 ? "grid-cols-2 gap-3" : "grid-cols-1"
            }`}
          >
            {ponds.map((slice) => (
              <DuckPondColumn
                key={slice.pondIndex}
                pondIndex={slice.pondIndex}
                lanes={slice.lanes}
                layout={layout}
                trackTravelPx={trackTravelPx}
                positionsByItemId={positionsByItemId}
                leaderId={leaderId}
                phase={phase}
                winningItemId={winningItemId}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </motion.div>
        </div>

        <AnimatePresence>
          {phase === "countdown" && countdown !== null ? (
            <motion.div
              key={`dense-countdown-${countdown}`}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.15 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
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

      <aside
        aria-label="Live top 5 leaderboard"
        className="flex shrink-0 flex-col justify-between gap-2 rounded-xl border-2 border-amber-500/40 arcade-floor p-3 md:w-60 dark:border-amber-400/30"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-2 dark:border-zinc-800">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {phase === "finished" ? "Final Top 5" : "Top 5 Live"}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
              {lanes.length} ducks{layout.pondCount === 2 ? " · 2 ponds" : ""}
            </span>
          </div>

          <ol className="space-y-1.5">
            {topFive.map((lane, index) => {
              const pct = Math.round((positionsByItemId[lane.item.id] ?? 0) * 100);
              const isWinnerRow =
                phase === "finished" && winningItemId === lane.item.id;

              return (
                <li
                  key={lane.item.id}
                  className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-xs ${
                    isWinnerRow
                      ? "border-emerald-600 bg-emerald-50/90 dark:border-emerald-400 dark:bg-emerald-950/50"
                      : index === 0 && phase === "racing"
                        ? "border-sky-300 bg-sky-50/70 dark:border-sky-700 dark:bg-sky-950/35"
                        : "border-zinc-200/80 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-950/40"
                  }`}
                >
                  <span className="w-5 shrink-0 font-mono text-[11px] font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">
                    #{index + 1}
                  </span>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: lane.accentHex }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate font-medium text-zinc-900 dark:text-zinc-100">
                    {lane.item.label}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                    {pct}%
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {phase === "finished" && winnerLane ? (
          <div className="rounded-lg border border-emerald-600/50 bg-emerald-50/80 p-2.5 dark:border-emerald-400/50 dark:bg-emerald-950/40">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Winner · Lane #{winnerLane.laneNumber}</span>
            </div>
            <p className="mt-0.5 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              {winnerLane.item.label}
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            All {lanes.length} ducks race simultaneously
            {layout.pondCount === 2 ? " across twin ponds" : ""}; names shown
            for current top 5 and winner.
          </p>
        )}
      </aside>
    </div>
  );
}
