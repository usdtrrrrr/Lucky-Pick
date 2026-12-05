// modes/plinko/PlinkoView.tsx — Stage-fitted Plinko view with proportional slots and compact roster legend
"use client";

import { ArrowDown, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useMemo } from "react";
import { ModeTopBarControls } from "@/components";
import { useCelebration, useModePacingAudio } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { getPlinkoItemWeight } from "./plinko.logic";
import { PLINKO_WORLD_W } from "./plinko-physics";
import { PLINKO_LABEL_MIN_WIDTH, PlinkoBoard } from "./PlinkoBoard";
import { PlinkoOddsList } from "./PlinkoOddsList";
import { PlinkoRosterLegend } from "./PlinkoRosterLegend";
import { usePlinko } from "./usePlinko";

export function PlinkoView({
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
    slots,
    geometry,
    pegs,
    ballPos,
    trail,
    pegEffects,
    ballSquash,
    isSlowLastBounce,
    probabilitiesByItemId,
    lastResult,
    dropBall,
    skipDrop,
  } = usePlinko({
    pool,
    isRecording,
    densityTier,
    autoRunToken,
    onPickComplete: handlePickComplete,
    onTick: triggerTick,
  });

  const isRunning = phase === "dropping" || phase === "settling";
  const { markSkipped } = useModePacingAudio("plinko", isRunning, {
    skipTickCues: true,
  });

  const handleSkip = useCallback(() => {
    markSkipped();
    skipDrop();
  }, [markSkipped, skipDrop]);

  const isDisabled = pool.items.length < 2 || isRunning || isRecording;

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const winningSlot = useMemo(
    () => (winningItem ? slots.find((s) => s.item.id === winningItem.id) ?? null : null),
    [slots, winningItem]
  );

  const showNumbersOnly = useMemo(
    () =>
      densityTier !== "comfortable" ||
      slots.some((s) => (s.endX - s.startX) * PLINKO_WORLD_W < PLINKO_LABEL_MIN_WIDTH),
    [densityTier, slots]
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ModeTopBarControls
        onPrimaryAction={dropBall}
        primaryDisabled={isDisabled}
        isRunning={isRunning && !isRecording}
        onSkip={handleSkip}
      >
        <button
          type="button"
          onClick={dropBall}
          disabled={isDisabled}
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          {lastResult ? (
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {phase === "settling"
              ? "Settling..."
              : phase === "dropping"
                ? isSlowLastBounce
                  ? "Final bounce..."
                  : "Dropping..."
                : lastResult
                  ? "Drop again"
                  : "Drop ball"}
          </span>
        </button>
      </ModeTopBarControls>

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 overflow-hidden bg-transparent px-4 py-3 sm:px-5 sm:py-4">
        <PlinkoBoard
          slots={slots}
          geometry={geometry}
          pegs={pegs}
          ballPos={ballPos}
          trail={trail}
          pegEffects={pegEffects}
          ballSquash={ballSquash}
          winningItemId={winningItem?.id ?? null}
          isLanded={phase === "landed"}
          showNumbersOnly={showNumbersOnly}
        />

        {showNumbersOnly ? (
          <PlinkoRosterLegend
            slots={slots}
            winningItemId={winningItem?.id ?? null}
            isLanded={phase === "landed"}
          />
        ) : null}

        <div className="min-h-[48px] shrink-0 text-center">
          <AnimatePresence mode="wait">
            {isRunning ? (
              <motion.div
                key={`plinko-${phase}-${isSlowLastBounce ? "slow" : "fast"}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-0.5"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {phase === "settling"
                    ? "Settled · confirming slot"
                    : isSlowLastBounce
                      ? "Slow motion · last two rows"
                      : "Bouncing through pegs"}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Every item has a proportional slot; crypto draw picks the winner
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
                  {winningSlot ? `Settled in slot #${winningSlot.slotIndex + 1}` : "Ball settled in slot"}
                </p>
                <p className="truncate text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                  {winningItem.label}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getPlinkoItemWeight(winningItem))} ·{" "}
                  {((lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100).toFixed(1)}% share
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="plinko-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-0.5"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Ready to drop
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Press Drop ball to release from the top peg and record the pick.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <PlinkoOddsList
        items={pool.items}
        probabilitiesByItemId={probabilitiesByItemId}
        isLanded={phase === "landed"}
        winningItemId={winningItem?.id ?? null}
        densityTier={densityTier}
      />
    </div>
  );
}
