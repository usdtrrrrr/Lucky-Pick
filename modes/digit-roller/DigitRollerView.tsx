"use client";

import { Hash, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import { useCelebration } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { DigitReelColumn } from "./DigitReelColumn";
import { DigitRollerGuard } from "./DigitRollerGuard";
import { useDigitRoller } from "./useDigitRoller";

export function DigitRollerView({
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
    isEligible, phase, noRepeats, setNoRepeats, drawnCount, remainingItems,
    isExhausted, idleSlotCount, activePlan, lockedCount, lastResult,
    prefersReducedMotion, roll, resetSession,
  } = useDigitRoller({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const isBusy = phase === "rolling" || phase === "suspense" || isRecording;
  const winningItem = lastResult?.selectedItems[0] ?? null;

  if (!isEligible) {
    return <DigitRollerGuard poolName={pool.name} />;
  }

  return (
    <div className="flex flex-col">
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
            <span>Uniform Odometer Draw</span>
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
          onClick={roll}
          disabled={isBusy || isExhausted}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <Hash className="h-4 w-4" aria-hidden="true" />
          <span>
            {phase === "rolling"
              ? "Rolling digits..."
              : phase === "suspense"
                ? "Final digit..."
                : lastResult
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
            onClick={() => setNoRepeats(!noRepeats)}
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
            {remainingItems.length.toLocaleString()} of{" "}
            {pool.items.length.toLocaleString()} remaining
          </span>
        </div>

        <button
          type="button"
          onClick={resetSession}
          disabled={isBusy || (drawnCount === 0 && !activePlan)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div
        data-density={densityTier}
        className={`flex flex-col items-center gap-6 border-b border-zinc-200 bg-zinc-50/70 px-5 dark:border-zinc-800 dark:bg-zinc-950/40 ${
          densityTier === "dense" ? "py-7" : "py-10"
        }`}
      >
        {isExhausted ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/90 px-5 py-4 text-center dark:border-amber-900/60 dark:bg-amber-950/40">
            <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
              All numbers in this range have been drawn this session
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Reset the session counter or turn off No repeats to continue rolling.
            </p>
            <button
              type="button"
              onClick={resetSession}
              className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-md bg-amber-600 px-3 text-xs font-medium text-white hover:bg-amber-700 whitespace-nowrap dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset remaining</span>
            </button>
          </div>
        ) : null}

        <div
          className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-5 dark:border-zinc-800 dark:bg-zinc-900"
          aria-live="polite"
        >
          {activePlan
            ? activePlan.slots.map((slot, index) => (
                <DigitReelColumn
                  key={`${activePlan.result.executedAt}-${slot.slotIndex}`}
                  slot={slot}
                  isLocked={index < lockedCount}
                  isSuspenseTarget={
                    phase === "suspense" && index === activePlan.slots.length - 1
                  }
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))
            : Array.from({ length: idleSlotCount }, (_, idx) => (
                <DigitReelColumn
                  key={`idle-${idx}`}
                  slot={null}
                  isLocked={false}
                  isSuspenseTarget={false}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
        </div>

        <div className="min-h-[56px] text-center">
          <AnimatePresence mode="wait">
            {phase === "rolling" || phase === "suspense" ? (
              <motion.div
                key={`dr-${phase}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {phase === "suspense"
                    ? "Holding before final digit..."
                    : "Locking digits left to right"}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  {lockedCount} of {activePlan?.slots.length ?? 0} locked
                </p>
              </motion.div>
            ) : winningItem && lastResult ? (
              <motion.div
                key={lastResult.executedAt}
                initial={{ opacity: 0, scale: 0.96, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Drawn number
                </p>
                <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-950 dark:text-zinc-50">
                  {winningItem.label}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="dr-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Ready to roll
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Uniform cryptographic draw across{" "}
                  {remainingItems.length.toLocaleString()} available values.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
