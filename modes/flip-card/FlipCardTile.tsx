"use client";

import { motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import { getFlipCardWeight, type FlipCardSlot } from "./flip-card.logic";

interface FlipCardTileProps {
  slot: FlipCardSlot;
  oddsPercent: number | null;
  disabled: boolean;
  isDimmed: boolean;
  prefersReducedMotion: boolean;
  onSelect: (slotId: string) => void;
  onFlipComplete: (slotId: string) => void;
}

export function FlipCardTile({
  slot,
  oddsPercent,
  disabled,
  isDimmed,
  prefersReducedMotion,
  onSelect,
  onFlipComplete,
}: FlipCardTileProps) {
  const cardIndex = String(slot.slotNumber).padStart(2, "0");
  const revealed = slot.revealedItem;

  return (
    <div className="[perspective:1000px]">
      <button
        type="button"
        onClick={() => onSelect(slot.slotId)}
        disabled={disabled}
        aria-pressed={slot.isFlipped}
        aria-label={
          slot.isFlipped && revealed
            ? `Card ${slot.slotNumber} revealed: ${revealed.label}`
            : `Flip face-down card ${slot.slotNumber}`
        }
        className={`group relative block aspect-[3/4] min-h-[148px] w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default dark:focus-visible:outline-emerald-400 ${
          isDimmed ? "opacity-55" : "opacity-100"
        } transition-opacity duration-200`}
      >
        <motion.div
          initial={false}
          animate={{ rotateY: slot.isFlipped ? 180 : 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.56, ease: [0.16, 1, 0.3, 1] }
          }
          onAnimationComplete={() => {
            if (slot.isFlipped) {
              onFlipComplete(slot.slotId);
            }
          }}
          className="relative h-full w-full [transform-style:preserve-3d]"
        >
          <div className="absolute inset-0 flex flex-col justify-between rounded-xl border border-zinc-300 bg-white p-3 transition-[border-color,transform] duration-150 [backface-visibility:hidden] group-hover:not-disabled:-translate-y-0.5 group-hover:not-disabled:border-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:group-hover:not-disabled:border-emerald-400">
            <span className="font-mono text-[11px] font-medium tabular-nums text-zinc-400 dark:text-zinc-500">
              {cardIndex}
            </span>

            <div className="flex flex-1 items-center justify-center">
              <svg
                width="44"
                height="56"
                viewBox="0 0 44 56"
                fill="none"
                aria-hidden="true"
                className="text-zinc-300 transition-colors duration-150 group-hover:not-disabled:text-emerald-600/80 dark:text-zinc-700 dark:group-hover:not-disabled:text-emerald-400/80"
              >
                <rect
                  x="2"
                  y="2"
                  width="40"
                  height="52"
                  rx="6"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <path
                  d="M22 14L31 28L22 42L13 28L22 14Z"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <path
                  d="M22 21L26.5 28L22 35L17.5 28L22 21Z"
                  fill="currentColor"
                  fillOpacity="0.18"
                />
              </svg>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                Tap to flip
              </span>
              <span className="font-mono text-[11px] font-medium tabular-nums text-zinc-400 dark:text-zinc-500">
                {cardIndex}
              </span>
            </div>
          </div>

          <div className="absolute inset-0 flex flex-col justify-between rounded-xl border border-emerald-600 bg-emerald-50/85 p-3.5 text-center [transform:rotateY(180deg)] [backface-visibility:hidden] dark:border-emerald-400 dark:bg-emerald-950/55">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                Revealed
              </span>
              <span className="font-mono text-[11px] tabular-nums text-emerald-700/80 dark:text-emerald-300/80">
                {cardIndex}
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center px-1">
              <span className="line-clamp-3 text-base font-semibold leading-snug tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
                {revealed?.label ?? ""}
              </span>
            </div>

            <div className="font-mono text-[11px] tabular-nums text-zinc-600 dark:text-zinc-300">
              {revealed && oddsPercent !== null
                ? `W ${formatWeight(getFlipCardWeight(revealed))} · ${oddsPercent.toFixed(1)}%`
                : ""}
            </div>
          </div>
        </motion.div>
      </button>
    </div>
  );
}
