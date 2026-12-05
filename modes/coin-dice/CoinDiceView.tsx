// modes/coin-dice/CoinDiceView.tsx — Coin / Dice mode view with drama-scaled toss/bounce/wobble pacing and Skip support
"use client";

import { Dices, RotateCcw } from "lucide-react";
import { useCallback } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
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
    phaseDurations,
    winningFaceIndex,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    toss,
    skipToss,
  } = useCoinDice({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const isAnimating =
    phase === "tumbling" ||
    phase === "bouncing" ||
    phase === "wobbling" ||
    phase === "beat";
  const { markSkipped } = useModePacingAudio("coin-dice", isAnimating, {
    skipTickCues: true,
  });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipToss();
  }, [markSkipped, skipToss]);

  const isBusy = isAnimating || isRecording;

  const buttonLabel =
    phase === "tumbling"
      ? "Tossing..."
      : phase === "bouncing"
        ? "Bouncing..."
        : phase === "wobbling" || phase === "beat"
          ? "Settling..."
          : lastResult
            ? kind === "coin"
              ? "Flip again"
              : "Roll again"
            : kind === "coin"
              ? "Flip coin"
              : "Roll die";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ModeTopBarControls
        onPrimaryAction={toss}
        primaryDisabled={!isSupported || isBusy}
        isRunning={isAnimating}
        onSkip={handleSkip}
      >
        <button
          type="button"
          onClick={toss}
          disabled={!isSupported || isBusy}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Dices className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{buttonLabel}</span>
        </button>
      </ModeTopBarControls>

      {!isSupported ? (
        <CoinDiceUnsupportedNotice
          poolName={pool.name}
          itemCount={pool.items.length}
        />
      ) : (
        <div className="flex flex-col items-center gap-5 bg-transparent px-5 py-6">
          <CoinDiceFeltTable
            phase={phase}
            phaseDurations={phaseDurations}
            prefersReducedMotion={prefersReducedMotion}
          >
            {kind === "coin" ? (
              <Coin3D
                faces={faces}
                rotateX={rotateX}
                rotateY={rotateY}
                rotateZ={rotateZ}
                phase={phase}
                phaseDurations={phaseDurations}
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
                phaseDurations={phaseDurations}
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
