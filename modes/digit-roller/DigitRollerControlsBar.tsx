"use client";

import { Hash, RotateCcw } from "lucide-react";
import { ModeTopBarControls } from "@/components";
import type { DigitRollerPhase } from "./useDigitRoller";

interface DigitRollerControlsBarProps {
  phase: DigitRollerPhase;
  isBusy: boolean;
  isRunning: boolean;
  isExhausted: boolean;
  hasLastResult: boolean;
  noRepeats: boolean;
  onToggleNoRepeats: (next: boolean) => void;
  drawnCount: number;
  hasActivePlan: boolean;
  onRoll: () => void;
  onSkip: () => void;
  onReset: () => void;
}

export function DigitRollerControlsBar({
  phase,
  isBusy,
  isRunning,
  isExhausted,
  hasLastResult,
  noRepeats,
  onToggleNoRepeats,
  drawnCount,
  hasActivePlan,
  onRoll,
  onSkip,
  onReset,
}: DigitRollerControlsBarProps) {
  return (
    <ModeTopBarControls
      onPrimaryAction={onRoll}
      primaryDisabled={isBusy || isExhausted}
      isRunning={isRunning}
      onSkip={onSkip}
    >
      <button
        type="button"
        role="switch"
        aria-checked={noRepeats}
        disabled={isBusy}
        onClick={() => onToggleNoRepeats(!noRepeats)}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
      >
        <span
          className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
            noRepeats
              ? "bg-emerald-600 dark:bg-emerald-500"
              : "bg-zinc-300 dark:bg-zinc-700"
          }`}
        >
          <span
            className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
              noRepeats ? "translate-x-3.5" : "translate-x-0.5"
            }`}
          />
        </span>
        <span className="whitespace-nowrap">No repeats</span>
      </button>

      <button
        type="button"
        onClick={onReset}
        disabled={isBusy || (drawnCount === 0 && !hasActivePlan)}
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Reset</span>
      </button>

      <button
        type="button"
        onClick={onRoll}
        disabled={isBusy || isExhausted}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
      >
        <Hash className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {phase === "rolling"
            ? "Flipping..."
            : phase === "suspense" || phase === "beat"
              ? "Final..."
              : hasLastResult
                ? "Roll again"
                : "Roll number"}
        </span>
      </button>
    </ModeTopBarControls>
  );
}
