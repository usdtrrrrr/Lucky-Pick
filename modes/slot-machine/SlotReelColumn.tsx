"use client";

import { motion } from "motion/react";
import type { ReelPlan } from "./slot-machine.logic";
import type { SlotMachinePhase } from "./useSlotMachine";

interface SlotReelColumnProps {
  reel: ReelPlan;
  spinRound: number;
  phase: SlotMachinePhase;
  isSettled: boolean;
  prefersReducedMotion: boolean;
  onReelComplete: (completedRound: number, reelIndex: number) => void;
}

export function SlotReelColumn({
  reel,
  spinRound,
  phase,
  isSettled,
  prefersReducedMotion,
  onReelComplete,
}: SlotReelColumnProps) {
  const isLockedWinner =
    (phase === "spinning" && isSettled) || phase === "revealed";
  const statusText =
    phase === "ready"
      ? "Ready"
      : phase === "spinning" && !isSettled
        ? "Spinning"
        : "Locked";

  return (
    <div className="flex flex-col gap-2">
      <div
        className={`relative h-[192px] overflow-hidden rounded-xl border bg-white transition-colors duration-200 dark:bg-zinc-900 ${
          isLockedWinner
            ? "border-emerald-600 dark:border-emerald-400"
            : "border-zinc-300 dark:border-zinc-700"
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-16 z-10 h-16 border-y transition-colors duration-200 ${
            isLockedWinner
              ? "border-emerald-500/70 bg-emerald-500/8 dark:border-emerald-400/60 dark:bg-emerald-400/10"
              : "border-zinc-300/80 bg-zinc-100/40 dark:border-zinc-700/80 dark:bg-zinc-800/30"
          }`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-12 bg-gradient-to-b from-white via-white/75 to-transparent dark:from-zinc-900 dark:via-zinc-900/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 bg-gradient-to-t from-white via-white/75 to-transparent dark:from-zinc-900 dark:via-zinc-900/75"
        />

        <motion.div
          key={`${spinRound}-${reel.reelIndex}`}
          initial={{ y: reel.startY }}
          animate={{ y: reel.targetY }}
          transition={
            prefersReducedMotion || spinRound === 0
              ? { duration: 0.01 }
              : {
                  duration: reel.durationSeconds,
                  ease: [0.12, 0.85, 0.22, 1],
                }
          }
          onAnimationComplete={() => onReelComplete(spinRound, reel.reelIndex)}
          className="flex flex-col"
        >
          {reel.strip.map((item, idx) => {
            const isLandingRow =
              idx === reel.targetIndex && isLockedWinner;

            return (
              <div
                key={`${reel.reelIndex}-${idx}-${item.id}`}
                className="flex h-16 shrink-0 items-center justify-center px-2.5 text-center"
              >
                <span
                  className={`truncate text-sm font-semibold tracking-tight transition-colors duration-150 ${
                    isLandingRow
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-zinc-900 dark:text-zinc-100"
                  }`}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </motion.div>
      </div>

      <div className="flex items-center justify-between px-1 text-[11px]">
        <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
          Reel {reel.reelIndex + 1}
        </span>
        <span
          className={`font-medium ${
            isLockedWinner
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-zinc-400 dark:text-zinc-500"
          }`}
        >
          {statusText}
        </span>
      </div>
    </div>
  );
}
