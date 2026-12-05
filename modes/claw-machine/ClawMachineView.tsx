// modes/claw-machine/ClawMachineView.tsx — Stage-fitted Claw Machine view for all pool items
"use client";

import { Hand, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useElementSize, useModePacingAudio } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { getClawItemWeight } from "./claw-machine.logic";
import { ClawCabinetStage } from "./ClawCabinetStage";
import { ClawOddsList } from "./ClawOddsList";
import { useClawMachine } from "./useClawMachine";

export function ClawMachineView({
  pool,
  isRecording,
  densityTier,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps) {
  const { triggerTick, triggerCelebration } = useCelebration();
  const defaultH = densityTier !== "comfortable" ? 350 : 290;
  const { ref: cabinetRef, width: cabinetWidth, height: cabinetHeight } =
    useElementSize<HTMLDivElement>(640, defaultH);

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      triggerCelebration();
      await onPickComplete(result);
    },
    [onPickComplete, triggerCelebration]
  );

  const {
    phase,
    capsules,
    clawXPercent,
    cableDropPx,
    moveDurationSec,
    prongsOpen,
    grabbedItemId,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    startGrab,
    skipGrab,
  } = useClawMachine({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    cabinetWidth,
    cabinetHeight,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const isBusy = phase !== "ready" && phase !== "won";
  const { markSkipped } = useModePacingAudio("claw-machine", isBusy, {
    skipTickCues: true,
  });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipGrab();
  }, [markSkipped, skipGrab]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ModeTopBarControls
        onPrimaryAction={startGrab}
        primaryDisabled={pool.items.length < 2 || isBusy || isRecording}
        isRunning={isBusy && !isRecording}
        onSkip={handleSkip}
      >
        <button
          type="button"
          onClick={startGrab}
          disabled={pool.items.length < 2 || isBusy || isRecording}
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Hand className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {isBusy
              ? phase === "slipped"
                ? "Slipped! Re-grabbing..."
                : "Grabbing..."
              : lastResult
                ? "Grab again"
                : "Drop claw"}
          </span>
        </button>
      </ModeTopBarControls>

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 overflow-hidden bg-transparent px-4 py-3 sm:px-5 sm:py-4">
        <ClawCabinetStage
          cabinetRef={cabinetRef}
          capsules={capsules}
          phase={phase}
          clawXPercent={clawXPercent}
          cableDropPx={cableDropPx}
          moveDurationSec={moveDurationSec}
          prongsOpen={prongsOpen}
          grabbedItemId={grabbedItemId}
          winningItemId={winningItem?.id ?? null}
          densityTier={densityTier}
          prefersReducedMotion={prefersReducedMotion}
        />

        <div className="min-h-[46px] shrink-0 text-center">
          <AnimatePresence mode="wait">
            {isBusy ? (
              <motion.div
                key={`claw-${phase}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-0.5"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {phase === "hovering"
                    ? "Hovering over target capsule..."
                    : phase === "gripping"
                      ? "Locking prongs onto prize..."
                      : phase === "slipped"
                        ? "Capsule slipped — re-centering claw"
                        : phase === "carrying"
                          ? "Carrying prize to chute"
                          : phase === "releasing" || phase === "reveal-beat"
                            ? "Releasing into prize chute..."
                            : "Positioning claw"}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Weighted crypto draw locks the prize capsule
                </p>
              </motion.div>
            ) : winningItem && lastResult ? (
              <motion.div
                key={lastResult.executedAt}
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-0.5"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Delivered to prize chute
                </p>
                <p className="truncate text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                  {winningItem.label}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getClawItemWeight(winningItem))} ·{" "}
                  {((lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100).toFixed(1)}% odds
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="claw-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-0.5"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Cabinet ready
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Press Drop claw to sweep, grab a capsule, and drop it in the chute.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <ClawOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        isWon={phase === "won"}
        winningItemId={winningItem?.id ?? null}
        densityTier={densityTier}
      />
    </div>
  );
}
