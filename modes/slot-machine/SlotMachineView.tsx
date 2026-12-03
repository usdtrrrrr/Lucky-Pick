"use client";

import { Play, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModeRendererProps } from "../mode-module.interface";
import { getSlotItemWeight, SLOT_REEL_COUNT } from "./slot-machine.logic";
import { SlotReelColumn } from "./SlotReelColumn";
import { useSlotMachine } from "./useSlotMachine";

export function SlotMachineView({
  pool,
  isRecording,
  onPickComplete,
}: ModeRendererProps) {
  const {
    spinRound,
    phase,
    reels,
    settledReels,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    prefersReducedMotion,
    leverPulled,
    handlePullLever,
    handleReelComplete,
  } = useSlotMachine({ pool, isRecording, onPickComplete });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const settledCount = settledReels.filter(Boolean).length;
  const isDisabled = pool.items.length < 2 || phase === "spinning" || isRecording;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Slot Machine</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {SLOT_REEL_COUNT} reels
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePullLever}
          disabled={isDisabled}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "spinning"
              ? "Spinning..."
              : lastResult
                ? "Spin again"
                : "Pull lever"}
          </span>
        </button>
      </div>

      <div className="flex flex-col items-center gap-6 border-b border-zinc-200 bg-zinc-50/70 px-5 py-8 dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="flex w-full max-w-2xl items-center justify-center gap-4">
          <div className="grid flex-1 grid-cols-3 gap-3 rounded-2xl border border-zinc-200 bg-zinc-100/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
            {reels.map((reel) => (
              <SlotReelColumn
                key={reel.reelIndex}
                reel={reel}
                spinRound={spinRound}
                phase={phase}
                isSettled={Boolean(settledReels[reel.reelIndex])}
                prefersReducedMotion={prefersReducedMotion}
                onReelComplete={handleReelComplete}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handlePullLever}
            disabled={isDisabled}
            aria-label="Pull slot machine lever"
            className="hidden sm:flex h-[192px] w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white px-2 transition-colors duration-150 hover:border-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-400 dark:focus-visible:outline-emerald-400"
          >
            <div className="relative flex h-28 w-2 justify-center rounded-full bg-zinc-200 dark:bg-zinc-700">
              <motion.div
                animate={{
                  y: leverPulled && !prefersReducedMotion ? 56 : 0,
                }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="h-5 w-5 -translate-y-1 rounded-full border border-emerald-700 bg-emerald-600 dark:border-emerald-300 dark:bg-emerald-400"
              />
            </div>
            <span className="mt-2.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
              Lever
            </span>
          </button>
        </div>

        <div className="min-h-[60px] text-center">
          <AnimatePresence mode="wait">
            {phase === "spinning" ? (
              <motion.div
                key="slot-spinning"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Reels locking ({settledCount}/{SLOT_REEL_COUNT})
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Each reel stops sequentially on the weighted winner
                </p>
              </motion.div>
            ) : winningItem && lastResult ? (
              <motion.div
                key={lastResult.executedAt}
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  All three reels matched
                </p>
                <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {winningItem.label}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getSlotItemWeight(winningItem))} ·{" "}
                  {(
                    (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) *
                    100
                  ).toFixed(1)}
                  % base odds
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="slot-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Pull the lever to spin
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  A weighted crypto draw selects the target first, then all
                  three reels stop in sequence on the winner.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between px-5 py-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span>Slot odds</span>
          <div className="flex items-center gap-6">
            <span className="w-16 text-right">Weight</span>
            <span className="w-16 text-right">Odds</span>
          </div>
        </div>

        <ul
          role="list"
          className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800"
        >
          {pool.items.map((item) => {
            const isPicked =
              phase === "revealed" && winningItem?.id === item.id;
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;

            return (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-4 px-5 py-2.5 text-sm transition-colors duration-150 ${
                  isPicked
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <span className="truncate font-medium">{item.label}</span>
                <div className="flex items-center gap-6 shrink-0 font-mono text-xs tabular-nums">
                  <span className="w-16 text-right text-zinc-600 dark:text-zinc-300">
                    {formatWeight(getSlotItemWeight(item))}
                  </span>
                  <span className="w-16 text-right text-zinc-500 dark:text-zinc-400">
                    {odds.toFixed(1)}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
