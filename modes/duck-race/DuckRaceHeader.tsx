// modes/duck-race/DuckRaceHeader.tsx — Top header bar with pool stats and race trigger button
"use client";

import { Play, RotateCcw } from "lucide-react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckRaceHeaderProps {
  poolName: string;
  laneCount: number;
  itemCount: number;
  totalWeight: number;
  phase: DuckRacePhase;
  countdown: 3 | 2 | 1 | null;
  isSlowMotion: boolean;
  isBusy: boolean;
  isDenseLayout: boolean;
  lastResult: ModePickResult | null;
  onStartRace: () => void;
}

export function DuckRaceHeader({
  poolName,
  laneCount,
  itemCount,
  totalWeight,
  phase,
  countdown,
  isSlowMotion,
  isBusy,
  isDenseLayout,
  lastResult,
  onStartRace,
}: DuckRaceHeaderProps) {
  return (
    <div
      className={`flex shrink-0 flex-col gap-3 border-b border-zinc-200 px-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 ${
        isDenseLayout ? "py-2.5" : "py-4"
      }`}
    >
      <div className="min-w-0 space-y-0.5">
        <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {poolName}
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span>Duck Race</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{laneCount} lanes</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Total weight {formatWeight(totalWeight)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onStartRace}
        disabled={itemCount < 2 || isBusy}
        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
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
  );
}
