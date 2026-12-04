"use client";

import { Dices, RotateCcw } from "lucide-react";
import { useCallback } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { Coin3D } from "./Coin3D";
import { CoinDiceFeltTable } from "./CoinDiceFeltTable";
import { CoinDiceOddsList } from "./CoinDiceOddsList";
import {
  CoinDiceStatusReadout,
  CoinDiceUnsupportedNotice,
} from "./CoinDiceStatusReadout";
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
        <CoinDiceUnsupportedNotice
          poolName={pool.name}
          itemCount={pool.items.length}
        />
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

          <CoinDiceStatusReadout
            phase={phase}
            kind={kind}
            itemCount={pool.items.length}
            winningItem={winningItem}
            lastResult={lastResult}
          />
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
