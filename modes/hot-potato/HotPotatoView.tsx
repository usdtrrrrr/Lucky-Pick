"use client";

import { Flame, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useMemo } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { getHotPotatoWeight } from "./hot-potato.logic";
import { HotPotatoArena } from "./HotPotatoArena";
import { HotPotatoOddsList } from "./HotPotatoOddsList";
import { useHotPotato } from "./useHotPotato";

export function HotPotatoView({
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
    phase,
    seats,
    activeSeatIndex,
    fuseRemaining,
    passCount,
    wasSampled,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    startRound,
  } = useHotPotato({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const activeSeatIds = useMemo(
    () => new Set(seats.map((seat) => seat.item.id)),
    [seats]
  );
  const victimItem = lastResult?.selectedItems[0] ?? null;
  const isBusy = phase === "passing" || phase === "exploding" || isRecording;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Hot Potato</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{seats.length} seats</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={startRound}
          disabled={pool.items.length < 2 || isBusy}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "passing"
              ? `Passing (${passCount})...`
              : phase === "exploding"
                ? "Boom!"
                : lastResult
                  ? "Play again"
                  : "Light fuse"}
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-5 border-b border-zinc-200 bg-zinc-50/70 px-5 py-7 dark:border-zinc-800 dark:bg-zinc-950/40">
        <HotPotatoArena
          seats={seats}
          activeSeatIndex={activeSeatIndex}
          fuseRemaining={fuseRemaining}
          phase={phase}
          prefersReducedMotion={prefersReducedMotion}
        />

        <div className="min-h-[60px] text-center">
          <AnimatePresence mode="wait">
            {phase === "passing" || phase === "exploding" ? (
              <motion.div
                key="hp-passing"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                  {phase === "exploding" ? "Fuse burned out" : "Bomb in motion"}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Tick speed accelerates as the fuse shortens
                </p>
              </motion.div>
            ) : victimItem && lastResult ? (
              <motion.div
                key={lastResult.executedAt}
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                  Caught holding the bomb
                </p>
                <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {victimItem.label}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getHotPotatoWeight(victimItem))} ·{" "}
                  {(
                    (lastResult.probabilitiesByItemId[victimItem.id] ?? 0) * 100
                  ).toFixed(1)}
                  % share
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="hp-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Ready to pass the bomb
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Higher-weight items are more likely to be caught when the fuse
                  runs out.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <HotPotatoOddsList
        items={pool.items}
        activeSeatIds={activeSeatIds}
        probabilitiesByItemId={probabilitiesByItemId}
        isExploded={phase === "exploded"}
        victimItemId={victimItem?.id ?? null}
        wasSampled={wasSampled}
        densityTier={densityTier}
      />
    </div>
  );
}
