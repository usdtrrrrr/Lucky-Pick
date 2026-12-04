"use client";

import { AlertCircle, Dices, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { Coin3D } from "./Coin3D";
import { CoinDiceFeltTable } from "./CoinDiceFeltTable";
import {
  COIN_DICE_MAX_ITEMS,
  COIN_DICE_MIN_ITEMS,
  getCoinDiceWeight,
} from "./coin-dice.logic";
import { CoinDiceOddsList } from "./CoinDiceOddsList";
import { Dice3D } from "./Dice3D";
import { useCoinDice } from "./useCoinDice";

export function CoinDiceView({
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
    isSupported,
    kind,
    phase,
    faces,
    rotateX,
    rotateY,
    rotateZ,
    winningFaceIndex,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    toss,
  } = useCoinDice({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const isBusy = phase === "tumbling" || phase === "wobbling" || isRecording;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{kind === "coin" ? "3D Coin Flip" : "3D Die Roll"}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {pool.items.length} items
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toss}
          disabled={!isSupported || isBusy}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Dices className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {phase === "tumbling"
              ? "Tumbling..."
              : phase === "wobbling"
                ? "Settling..."
                : lastResult
                  ? kind === "coin"
                    ? "Flip again"
                    : "Roll again"
                  : kind === "coin"
                    ? "Flip coin"
                    : "Roll die"}
          </span>
        </button>
      </div>

      {!isSupported ? (
        <div className="flex flex-col items-center justify-center gap-2 border-b border-zinc-200 bg-zinc-50/70 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-950/40">
          <AlertCircle
            className="h-6 w-6 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Coin / Dice supports {COIN_DICE_MIN_ITEMS} to {COIN_DICE_MAX_ITEMS}{" "}
            items
          </p>
          <p className="max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            &ldquo;{pool.name}&rdquo; currently has {pool.items.length} items.
            Use 2 items for a 3D coin flip, 3 to 6 items for a 3D die roll, or
            switch modes.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 border-b border-zinc-200 bg-zinc-50/70 px-5 py-6 dark:border-zinc-800 dark:bg-zinc-950/40">
          <CoinDiceFeltTable
            phase={phase}
            prefersReducedMotion={prefersReducedMotion}
          >
            {kind === "coin" ? (
              <Coin3D
                faces={faces}
                rotateX={rotateX}
                rotateY={rotateY}
                rotateZ={rotateZ}
                phase={phase}
                winningFaceIndex={winningFaceIndex}
                prefersReducedMotion={prefersReducedMotion}
              />
            ) : (
              <Dice3D
                faces={faces}
                rotateX={rotateX}
                rotateY={rotateY}
                rotateZ={rotateZ}
                phase={phase}
                winningFaceIndex={winningFaceIndex}
                prefersReducedMotion={prefersReducedMotion}
              />
            )}
          </CoinDiceFeltTable>

          <div className="min-h-[60px] text-center">
            <AnimatePresence mode="wait">
              {phase === "tumbling" || phase === "wobbling" ? (
                <motion.div
                  key={`cd-${phase}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                  className="space-y-1"
                >
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {phase === "wobbling"
                      ? "Final wobble settle"
                      : kind === "coin"
                        ? "Coin spinning in 3D"
                        : "Die tumbling in 3D"}
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Weighted crypto draw decides the landing face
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
                    Landed face up
                  </p>
                  <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {winningItem.label}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    Weight {formatWeight(getCoinDiceWeight(winningItem))} ·{" "}
                    {(
                      (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) *
                      100
                    ).toFixed(1)}
                    % share
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="cd-ready"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="space-y-1"
                >
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Ready to {kind === "coin" ? "flip" : "roll"}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {kind === "coin"
                      ? "2-item pool renders a 3D coin flip."
                      : `${pool.items.length}-item pool mapped onto a 6-sided 3D die.`}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      <CoinDiceOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        isSettled={phase === "settled"}
        winningItemId={winningItem?.id ?? null}
        densityTier={densityTier}
      />
    </div>
  );
}
