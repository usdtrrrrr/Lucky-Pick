// modes/slot-machine/SlotReelColumn.tsx — Glossy curved casino reel drum with spin motion blur and labeled headers (Họ, Tên đệm, Tên)
"use client";

import { motion } from "motion/react";
import { getSeededArtVariation } from "@/lib/art";
import type { ArtDetailLevel } from "@/types";
import type { ReelPlan } from "./slot-machine.logic";
import type { SlotMachinePhase } from "./useSlotMachine";

interface SlotReelColumnProps {
  reel: ReelPlan;
  spinRound: number;
  phase: SlotMachinePhase;
  isSettled: boolean;
  isTeasing: boolean;
  isSkipped: boolean;
  isSplitMode?: boolean;
  detail: ArtDetailLevel;
  prefersReducedMotion: boolean;
}

export function SlotReelColumn({
  reel,
  spinRound,
  phase,
  isSettled,
  isTeasing,
  isSkipped,
  isSplitMode = false,
  detail,
  prefersReducedMotion,
}: SlotReelColumnProps) {
  const isLockedWinner =
    ((phase === "spinning" || phase === "beat") && isSettled) ||
    phase === "revealed";
  const isActivelySpinning =
    phase === "spinning" && !isSettled && !prefersReducedMotion && !isSkipped;
  const isFull = detail === "full";
  const isFinalCrawlReel = reel.reelIndex === 2;

  return (
    <div className="flex flex-col gap-1.5">
      {/* Top Header Label */}
      <div className="flex items-center justify-center pb-0.5">
        <span className="font-display text-[11px] font-bold tracking-wider text-amber-500 uppercase dark:text-amber-400">
          {reel.reelTitle}
        </span>
      </div>

      <div
        className={`relative h-[192px] overflow-hidden rounded-xl border-2 bg-gradient-to-b from-zinc-200 via-white to-zinc-200 shadow-inner transition-colors duration-200 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 ${
          isLockedWinner
            ? "border-amber-400 ring-2 ring-amber-400/40"
            : isTeasing
              ? "border-rose-400 ring-2 ring-rose-400/50"
              : "border-zinc-500 dark:border-zinc-600"
        }`}
      >
        {/* Center payline highlight lens */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-16 z-20 h-16 border-y-2 transition-colors duration-200 ${
            isLockedWinner
              ? "border-amber-500/80 bg-amber-300/15 dark:border-amber-400/75 dark:bg-amber-400/10"
              : isTeasing
                ? "border-rose-400/85 bg-rose-400/15"
                : "border-zinc-400/70 bg-white/25 dark:border-zinc-600/70 dark:bg-white/5"
          }`}
        />

        {/* Cylindrical top & bottom curvature shading */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-zinc-900/45 via-zinc-900/15 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-zinc-900/45 via-zinc-900/15 to-transparent"
        />

        {/* Diagonal glass gloss streak */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-2 z-20 w-4 bg-gradient-to-r from-white/40 to-transparent dark:from-white/10"
        />

        {/* Subtle motion blur streaks while spinning */}
        {isActivelySpinning && !isTeasing ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-amber-300/10 via-white/25 to-amber-300/10 backdrop-blur-[0.6px]"
          />
        ) : null}

        <motion.div
          key={`${spinRound}-${reel.reelIndex}`}
          initial={{ y: isSkipped ? reel.targetY : reel.startY }}
          animate={{ y: reel.targetY }}
          transition={
            prefersReducedMotion || spinRound === 0 || isSkipped
              ? { duration: 0.01 }
              : {
                  delay: reel.startDelaySeconds,
                  duration: reel.durationSeconds,
                  ease: isFinalCrawlReel
                    ? [0.04, 0.96, 0.14, 1]
                    : [0.14, 0.88, 0.24, 1],
                }
          }
          className={`flex flex-col ${isActivelySpinning && !isTeasing ? "blur-[0.5px]" : ""}`}
        >
          {reel.strip.map((item, idx) => {
            const isLandingRow = idx === reel.targetIndex && isLockedWinner;
            const { palette } = getSeededArtVariation(item.id);

            return (
              <div
                key={`${reel.reelIndex}-${idx}-${item.id}`}
                className="flex h-16 shrink-0 items-center justify-center gap-1.5 border-b border-zinc-300/60 px-2 text-center dark:border-zinc-700/60"
              >
                {isFull && !isSplitMode ? (
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: palette.primary }}
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/20"
                  />
                ) : null}
                <span
                  className={`truncate font-semibold tracking-tight transition-colors duration-150 ${
                    isSplitMode
                      ? "text-base font-bold sm:text-lg"
                      : isFull
                        ? "text-sm"
                        : "text-xs"
                  } ${
                    isLandingRow
                      ? "font-bold text-amber-700 dark:text-amber-300"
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

      <div className="flex items-center justify-between px-1 text-[10px]">
        <span className="font-mono tabular-nums text-zinc-400">
          {reel.reelTitle}
        </span>
        <span
          className={`font-semibold ${
            isLockedWinner ? "text-amber-300" : "text-zinc-400"
          }`}
        >
          {phase === "ready"
            ? "Ready"
            : phase === "spinning" && !isSettled
              ? "Spinning"
              : "Locked"}
        </span>
      </div>
    </div>
  );
}
