// modes/duck-race/DuckDenseTrack.tsx — Stage-fitted thin duck race lanes with live top-5 leaderboard beside track
"use client";

import { Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import {
  computeDenseDuckLaneLayout,
  type DuckLane,
} from "./duck-race.logic";
import { DuckIllustration } from "./DuckIllustration";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckDenseTrackProps {
  lanes: DuckLane[];
  positionsByItemId: Record<string, number>;
  leaderId: string | null;
  rankings: DuckLane[];
  phase: DuckRacePhase;
  countdown: 3 | 2 | 1 | null;
  isPhotoFinish: boolean;
  winningItemId: string | null;
  prefersReducedMotion: boolean;
}

export function DuckDenseTrack({
  lanes,
  positionsByItemId,
  leaderId,
  rankings,
  phase,
  countdown,
  isPhotoFinish,
  winningItemId,
  prefersReducedMotion,
}: DuckDenseTrackProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>(640, 340);

  const layout = useMemo(
    () => computeDenseDuckLaneLayout(lanes.length, height),
    [height, lanes.length]
  );

  const trackTravelPx = Math.max(60, width - layout.duckWidth - 18);
  const topFive = useMemo(() => rankings.slice(0, 5), [rankings]);
  const winnerLane = useMemo(
    () => lanes.find((lane) => lane.item.id === winningItemId) ?? null,
    [lanes, winningItemId]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
      <div className="relative flex min-h-[220px] min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-gradient-to-b from-sky-100/80 to-cyan-100/75 p-2 dark:border-zinc-800 dark:from-sky-950/40 dark:to-cyan-950/35">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2 left-2 z-10 w-1 rounded-full bg-amber-500/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2 right-3 z-10 flex w-2 flex-col justify-between"
        >
          <span className="h-2 w-full rounded-t bg-amber-500" />
          <span className="flex-1 bg-[repeating-linear-gradient(180deg,#18181b_0_4px,#ffffff_4px_8px)] opacity-70 dark:bg-[repeating-linear-gradient(180deg,#f4f4f5_0_4px,#27272a_4px_8px)]" />
          <span className="h-2 w-full rounded-b bg-amber-500" />
        </div>

        <div
          ref={ref}
          className="relative flex min-h-0 w-full flex-1 flex-col justify-center overflow-hidden"
        >
          <motion.div
            animate={{
              scale: isPhotoFinish && !prefersReducedMotion ? 1.015 : 1,
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ gap: `${layout.gap}px`, height: `${layout.totalHeight}px` }}
            className="flex w-full flex-col will-change-transform"
          >
            {lanes.map((lane) => {
              const progress = positionsByItemId[lane.item.id] ?? 0;
              const isWinner =
                phase === "finished" && winningItemId === lane.item.id;
              const isLeader = phase === "racing" && leaderId === lane.item.id;
              const xPx = Math.max(0, progress * trackTravelPx);

              return (
                <div
                  key={lane.item.id}
                  style={{ height: `${layout.laneHeight}px` }}
                  className={`relative flex w-full shrink-0 items-center overflow-hidden rounded-xs ${
                    isWinner
                      ? "bg-emerald-200/80 dark:bg-emerald-900/60"
                      : isLeader
                        ? "bg-sky-200/70 dark:bg-sky-800/40"
                        : lane.laneNumber % 2 === 0
                          ? "bg-white/55 dark:bg-zinc-900/45"
                          : "bg-sky-100/55 dark:bg-sky-950/35"
                  }`}
                >
                  <div
                    style={{
                      transform: `translate3d(${xPx.toFixed(1)}px, 0, 0)`,
                    }}
                    className="relative z-10 flex items-center will-change-transform"
                  >
                    <DuckIllustration
                      seedId={lane.item.id}
                      detail="simple"
                      isRacing={phase === "racing"}
                      isLeader={isLeader}
                      isWinner={isWinner}
                      width={layout.duckWidth}
                      height={layout.duckHeight}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  </div>
                </div>
              );
            })}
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
              <span className="flex h-20 w-20 items-center justify-center rounded-full border border-zinc-200 bg-white font-mono text-4xl font-semibold tabular-nums text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50">
                {countdown}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <aside
        aria-label="Live top 5 leaderboard"
        className="flex shrink-0 flex-col justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 md:w-60 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-2 dark:border-zinc-800">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {phase === "finished" ? "Final Top 5" : "Top 5 Live"}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
              {lanes.length} ducks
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
            All {lanes.length} ducks race simultaneously; names shown for current
            top 5 and winner.
          </p>
        )}
      </aside>
    </div>
  );
}
