"use client";

import { motion } from "motion/react";
import type { DigitSlotPlan } from "./digit-roller.logic";

interface DigitReelColumnProps {
  slot: DigitSlotPlan | null;
  isLocked: boolean;
  isSuspenseTarget: boolean;
  prefersReducedMotion: boolean;
}

const CELL_HEIGHT_PX = 80;

export function DigitReelColumn({
  slot,
  isLocked,
  isSuspenseTarget,
  prefersReducedMotion,
}: DigitReelColumnProps) {
  const borderClass = isLocked
    ? "border-emerald-500 bg-white dark:border-emerald-400 dark:bg-zinc-900"
    : isSuspenseTarget
      ? "border-amber-500/80 bg-white dark:border-amber-400/80 dark:bg-zinc-900"
      : "border-zinc-300 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950";

  if (!slot) {
    return (
      <div
        className={`relative flex h-20 w-14 items-center justify-center overflow-hidden rounded-lg border sm:w-16 ${borderClass}`}
      >
        <span className="font-mono text-3xl font-semibold tabular-nums text-zinc-400 sm:text-4xl dark:text-zinc-600">
          0
        </span>
      </div>
    );
  }

  const targetOffsetY = -(slot.targetStripIndex * CELL_HEIGHT_PX);
  const durationSeconds = prefersReducedMotion
    ? 0
    : Math.max(0.35, slot.lockDelayMs / 1000);

  return (
    <div
      className={`relative h-20 w-14 overflow-hidden rounded-lg border transition-colors duration-150 sm:w-16 ${borderClass}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3 bg-gradient-to-b from-black/10 to-transparent dark:from-black/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3 bg-gradient-to-t from-black/10 to-transparent dark:from-black/40"
      />

      <motion.div
        key={`${slot.slotIndex}-${slot.targetChar}-${slot.lockDelayMs}`}
        initial={{ y: prefersReducedMotion ? targetOffsetY : 0 }}
        animate={{ y: targetOffsetY }}
        transition={{
          duration: durationSeconds,
          ease: [0.12, 0.88, 0.24, 1],
        }}
        className="flex flex-col"
      >
        {slot.stripChars.map((char, idx) => (
          <div
            key={`${slot.slotIndex}-${idx}-${char}`}
            className={`flex h-20 w-full shrink-0 items-center justify-center font-mono text-3xl font-semibold tabular-nums sm:text-4xl ${
              isLocked && idx === slot.targetStripIndex
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {char}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
