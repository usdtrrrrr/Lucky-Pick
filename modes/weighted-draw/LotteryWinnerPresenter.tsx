// modes/weighted-draw/LotteryWinnerPresenter.tsx — Winner pedestal card with brass holder, beat tension, and flipping nameplate
"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult, PoolItem } from "@/types";
import { LotteryBallArt } from "./LotteryBallArt";
import { getItemWeight } from "./weighted-draw.logic";
import type { WeightedDrawPhase } from "./weighted-draw-pacing";

interface LotteryWinnerPresenterProps {
  items: PoolItem[];
  phase: WeightedDrawPhase;
  nameplateFlipMs?: number;
  previewLabel: string | null;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
}

export function LotteryWinnerPresenter({
  items,
  phase,
  nameplateFlipMs = 800,
  previewLabel,
  lastResult,
  prefersReducedMotion,
}: LotteryWinnerPresenterProps) {
  const leadWinner = lastResult?.selectedItems[0] ?? null;
  const leadIndex = leadWinner ? items.findIndex((i) => i.id === leadWinner.id) : 0;
  const isWaitingStage =
    phase === "tumble" || phase === "tube-rise" || phase === "pre-flip-beat";
  const showWinner =
    (phase === "nameplate-flip" || phase === "complete") &&
    leadWinner !== null &&
    lastResult !== null;

  return (
    <div className="flex min-w-[210px] flex-col items-center justify-center rounded-2xl border border-rose-300/60 arcade-floor px-4 py-4 shadow-sm dark:border-amber-400/30">
      <AnimatePresence mode="wait">
        {isWaitingStage ? (
          <motion.div
            key={`waiting-${phase}-${previewLabel ?? "none"}`}
            initial={prefersReducedMotion ? false : { opacity: 0.5, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="flex flex-col items-center gap-2 text-center"
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {phase === "tumble"
                ? "Mixing chamber..."
                : phase === "tube-rise"
                  ? "Rising up chute..."
                  : "Poised at latch..."}
            </span>
            <p className="max-w-[190px] truncate text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {phase === "tumble"
                ? (previewLabel ?? "Mixing")
                : phase === "tube-rise"
                  ? "Extracting ball"
                  : "Hold for reveal"}
            </p>
          </motion.div>
        ) : showWinner ? (
          <motion.div
            key={lastResult.executedAt}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-2 text-center [perspective:600px]"
          >
            <LotteryBallArt
              seedId={leadWinner.id}
              ballNumber={Math.max(1, leadIndex + 1)}
              detail="full"
              sizePx={52}
              isHighlighted
            />

            <div className="-mt-2 h-2 w-14 rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 shadow-xs" />

            <motion.div
              initial={prefersReducedMotion ? false : { rotateX: -88, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : {
                      duration: Math.max(0.24, (nameplateFlipMs * 0.72) / 1000),
                      ease: [0.16, 1, 0.3, 1],
                    }
              }
              className="rounded-lg border border-amber-400/70 bg-amber-50/90 px-3 py-1.5 shadow-xs dark:bg-amber-950/50"
            >
              <p className="max-w-[200px] truncate text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                {leadWinner.label}
              </p>
              <p className="font-mono text-[10px] tabular-nums text-zinc-600 dark:text-zinc-300">
                W {formatWeight(getItemWeight(leadWinner))} ·{" "}
                {((lastResult.probabilitiesByItemId[leadWinner.id] ?? 0) * 100).toFixed(1)}%
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 py-3 text-center">
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Winner Holder
            </span>
            <p className="max-w-[180px] text-xs text-zinc-500 dark:text-zinc-400">
              Start draw to send the selected ball up the chute.
            </p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
