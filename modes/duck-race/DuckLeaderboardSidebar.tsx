// modes/duck-race/DuckLeaderboardSidebar.tsx — Compact live Top-5 leaderboard beside the Open Pond
"use client";

import { Trophy } from "lucide-react";
import type { DuckLane } from "./duck-race.logic";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckLeaderboardSidebarProps {
  lanes: DuckLane[];
  rankings: DuckLane[];
  positionsByItemId: Record<string, number>;
  phase: DuckRacePhase;
  winningItemId: string | null;
}

export function DuckLeaderboardSidebar({
  lanes,
  rankings,
  positionsByItemId,
  phase,
  winningItemId,
}: DuckLeaderboardSidebarProps) {
  const topFive = rankings.slice(0, 5);
  const winnerLane = lanes.find((lane) => lane.item.id === winningItemId) ?? null;

  return (
    <aside
      aria-label="Live top 5 leaderboard"
      className="flex shrink-0 flex-col justify-between gap-2 rounded-xl border-2 border-amber-500/40 arcade-floor p-3 md:w-56 dark:border-amber-400/30"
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
            const isWinnerRow = phase === "finished" && winningItemId === lane.item.id;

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
            <span>Winner · #{winnerLane.laneNumber}</span>
          </div>
          <p className="mt-0.5 truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            {winnerLane.item.label}
          </p>
        </div>
      ) : (
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Open pond racing with dynamic camera & lead pack tracking.
        </p>
      )}
    </aside>
  );
}
