"use client";

import { Hash, RotateCcw } from "lucide-react";
import type { Pool } from "@/types";
import type { DigitRollerPhase } from "./useDigitRoller";

interface DigitRollerControlsBarProps {
  pool: Pool;
  phase: DigitRollerPhase;
  isBusy: boolean;
  isExhausted: boolean;
  hasLastResult: boolean;
  noRepeats: boolean;
  onToggleNoRepeats: (next: boolean) => void;
  remainingCount: number;
  drawnCount: number;
  hasActivePlan: boolean;
  onRoll: () => void;
  onReset: () => void;
}

export function DigitRollerControlsBar({
  pool,
  phase,
  isBusy,
  isExhausted,
  hasLastResult,
  noRepeats,
  onToggleNoRepeats,
  remainingCount,
  drawnCount,
  hasActivePlan,
  onRoll,
  onReset,
}: DigitRollerControlsBarProps) {
  return (
    <>
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {pool.name}
            </h2>
            <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 whitespace-nowrap shrink-0 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300">
              Range
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Split-Flap Departure Draw</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {pool.range?.min} to {pool.range?.max} (step {pool.range?.step})
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {pool.items.length.toLocaleString()} numbers
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onRoll}
          disabled={isBusy || isExhausted}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <Hash className="h-4 w-4" aria-hidden="true" />
          <span>
            {phase === "rolling"
              ? "Flipping digits..."
              : phase === "suspense"
                ? "Final digit..."
                : hasLastResult
                  ? "Roll again"
                  : "Roll number"}
          </span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/50 px-5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={noRepeats}
            disabled={isBusy}
            onClick={() => onToggleNoRepeats(!noRepeats)}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50 dark:text-zinc-300"
          >
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                noRepeats
                  ? "bg-emerald-600 dark:bg-emerald-500"
                  : "bg-zinc-300 dark:bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                  noRepeats ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </span>
            <span className="whitespace-nowrap">No repeats</span>
          </button>

          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {remainingCount.toLocaleString()} of{" "}
            {pool.items.length.toLocaleString()} remaining
          </span>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={isBusy || (drawnCount === 0 && !hasActivePlan)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </>
  );
}
