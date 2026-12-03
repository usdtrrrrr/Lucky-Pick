"use client";

import { Gift } from "lucide-react";
import { motion } from "motion/react";
import type { GiftBoxRarityTier, GiftBoxSlot } from "./gift-box.logic";

interface GiftBoxTileProps {
  box: GiftBoxSlot;
  round: number;
  tier: GiftBoxRarityTier | null;
  oddsPercent: number | null;
  disabled: boolean;
  isDimmed: boolean;
  prefersReducedMotion: boolean;
  onSelect: (slotId: string) => void;
  onShakeComplete: (slotId: string, round: number) => void;
  onRevealComplete: (slotId: string, round: number) => void;
}

const TIER_TEXT_CLASSES: Record<GiftBoxRarityTier, string> = {
  Legendary: "text-amber-700 dark:text-amber-400",
  Epic: "text-emerald-700 dark:text-emerald-400",
  Rare: "text-sky-700 dark:text-sky-400",
  Common: "text-zinc-600 dark:text-zinc-400",
};

export function GiftBoxTile({
  box,
  round,
  tier,
  oddsPercent,
  disabled,
  isDimmed,
  prefersReducedMotion,
  onSelect,
  onShakeComplete,
  onRevealComplete,
}: GiftBoxTileProps) {
  const boxLabel = String(box.boxNumber).padStart(2, "0");
  const isShaking = box.state === "shaking";
  const isOpen = box.state === "opening" || box.state === "opened";
  const isOpening = box.state === "opening";
  const prize = box.revealedItem;

  return (
    <button
      type="button"
      onClick={() => onSelect(box.slotId)}
      disabled={disabled}
      aria-pressed={isOpen}
      aria-label={
        isOpen && prize
          ? `Box ${box.boxNumber} opened: ${prize.label}`
          : `Open sealed gift box ${box.boxNumber}`
      }
      className={`group relative flex min-h-[168px] w-full flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-[border-color,background-color,opacity] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default dark:focus-visible:outline-emerald-400 ${
        isOpen
          ? "border-emerald-600 bg-emerald-50/80 dark:border-emerald-400 dark:bg-emerald-950/50"
          : "border-zinc-300 bg-white hover:not-disabled:border-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:not-disabled:border-emerald-400"
      } ${isDimmed ? "opacity-55" : "opacity-100"}`}
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-zinc-500 dark:text-zinc-400">
          {isOpen ? "Opened" : isShaking ? "Opening..." : "Sealed"}
        </span>
        <span className="font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
          {boxLabel}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center py-2">
        {isOpen && prize ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.42, delay: 0.08, ease: [0.16, 1, 0.3, 1] }
            }
            onAnimationComplete={() => {
              if (isOpening) {
                onRevealComplete(box.slotId, round);
              }
            }}
            className="flex flex-col items-center justify-center gap-1.5 text-center"
          >
            <span className="line-clamp-2 text-base font-semibold leading-snug tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
              {prize.label}
            </span>
            {tier ? (
              <span
                className={`text-[11px] font-semibold ${TIER_TEXT_CLASSES[tier]}`}
              >
                {tier}
              </span>
            ) : null}
          </motion.div>
        ) : (
          <motion.div
            animate={
              isShaking && !prefersReducedMotion
                ? {
                    x: [0, -5, 5, -4, 4, -2, 0],
                    rotate: [0, -3, 3, -2, 2, -0.8, 0],
                  }
                : { x: 0, rotate: 0 }
            }
            transition={{ duration: 0.48, ease: "easeInOut" }}
            onAnimationComplete={() => {
              if (isShaking) {
                onShakeComplete(box.slotId, round);
              }
            }}
            className="relative flex flex-col items-center"
          >
            <motion.div
              animate={
                isOpen && !prefersReducedMotion
                  ? { y: -24, rotate: -14, opacity: 0 }
                  : { y: 0, rotate: 0, opacity: 1 }
              }
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="h-3 w-14 rounded-t-md border border-b-0 border-emerald-600/70 bg-emerald-500/15 dark:border-emerald-400/70 dark:bg-emerald-400/15"
            />
            <div className="flex h-11 w-12 items-center justify-center rounded-b-md border border-zinc-300 bg-zinc-50 text-zinc-600 transition-colors duration-150 group-hover:not-disabled:border-emerald-600 group-hover:not-disabled:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:group-hover:not-disabled:border-emerald-400 dark:group-hover:not-disabled:text-emerald-400">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </div>
          </motion.div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
          {isOpen && oddsPercent !== null
            ? `${oddsPercent.toFixed(1)}% odds`
            : "Tap to unbox"}
        </span>
      </div>
    </button>
  );
}
