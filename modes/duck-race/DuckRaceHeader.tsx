// modes/duck-race/DuckRaceHeader.tsx — Top bar action button for starting or re-running Duck Race
"use client";

import { Play, RotateCcw } from "lucide-react";
import { ModeTopBarControls } from "@/components";
import type { ModePickResult } from "@/types";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckRaceHeaderProps {
  itemCount: number;
  phase: DuckRacePhase;
  countdown: 3 | 2 | 1 | null;
  isSlowMotion: boolean;
  isBusy: boolean;
  lastResult: ModePickResult | null;
  onStartRace: () => void;
}

export function DuckRaceHeader({
  itemCount,
  phase,
  countdown,
  isSlowMotion,
  isBusy,
  lastResult,
  onStartRace,
}: DuckRaceHeaderProps) {
  return (
    <ModeTopBarControls
      onPrimaryAction={onStartRace}
      primaryDisabled={itemCount < 2 || isBusy}
    >
      <button
        type="button"
        onClick={onStartRace}
        disabled={itemCount < 2 || isBusy}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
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
    </ModeTopBarControls>
  );
}
