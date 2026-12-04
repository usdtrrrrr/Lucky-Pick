// modes/flip-card/FlipCardTile.tsx — Poker-style card tile with ornate back, deal fan, gold foil reveal, and holographic shimmer
"use client";

import { motion } from "motion/react";
import { getSeededArtVariation } from "@/lib/art";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import { getFlipCardWeight, type FlipCardSlot } from "./flip-card.logic";
import { PokerCardBackSvg } from "./PokerCardBackSvg";
import { PokerCardSuitCrest } from "./PokerCardSuitCrest";

interface FlipCardTileProps {
  slot: FlipCardSlot;
  totalSlots: number;
  oddsPercent: number | null;
  disabled: boolean;
  isDimmed: boolean;
  prefersReducedMotion: boolean;
  onSelect: (slotId: string) => void;
  onFlipComplete: (slotId: string) => void;
}

function getRarityGlowClass(oddsPercent: number | null): string {
  if (oddsPercent === null) return "shadow-md";
  if (oddsPercent < 12) {
    return "shadow-[0_0_22px_rgba(245,158,11,0.55)] ring-2 ring-amber-400";
  }
  if (oddsPercent < 28) {
    return "shadow-[0_0_18px_rgba(16,185,129,0.45)] ring-2 ring-emerald-400";
  }
  if (oddsPercent < 50) {
    return "shadow-[0_0_16px_rgba(14,165,233,0.4)] ring-2 ring-sky-400";
  }
  return "shadow-md ring-2 ring-amber-300";
}

export function FlipCardTile({
  slot,
  totalSlots,
  oddsPercent,
  disabled,
  isDimmed,
  prefersReducedMotion,
  onSelect,
  onFlipComplete,
}: FlipCardTileProps) {
  const cardIndex = String(slot.slotNumber).padStart(2, "0");
  const revealed = slot.revealedItem;
  const backVariation = getSeededArtVariation(slot.slotId);
  const faceVariation = getSeededArtVariation(revealed?.id ?? slot.slotId);

  const centerOffset = slot.slotNumber - 1 - (totalSlots - 1) / 2;
  const dealRotate = centerOffset * 2.2;
  const dealDelay = Math.min(0.28, (slot.slotNumber - 1) * 0.035);

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: 20, rotate: dealRotate * 1.4, scale: 0.9 }
      }
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : { duration: 0.36, delay: dealDelay, ease: [0.16, 1, 0.3, 1] }
      }
      className="[perspective:1000px]"
    >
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
        className={`group relative block aspect-[3/4] min-h-[148px] w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-default ${
          isDimmed ? "opacity-50" : "opacity-100"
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
          {/* Ornate poker card back */}
          <div className="absolute inset-0 overflow-hidden rounded-xl border border-zinc-300 shadow-sm transition-transform duration-150 [backface-visibility:hidden] group-hover:not-disabled:-translate-y-1 group-hover:not-disabled:shadow-md dark:border-zinc-700">
            <PokerCardBackSvg
              seedId={slot.slotId}
              slotNumber={slot.slotNumber}
              palette={backVariation.palette}
              patternIndex={backVariation.patternIndex}
              detail="full"
            />
          </div>

          {/* Revealed gold-foil poker card face with holographic shimmer */}
          <div
            className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-amber-100/80 p-3 text-center [transform:rotateY(180deg)] [backface-visibility:hidden] dark:from-zinc-900 dark:via-zinc-950 dark:to-amber-950/35 ${
              slot.isFlipped ? getRarityGlowClass(oddsPercent) : ""
            }`}
          >
            {slot.isFlipped && !prefersReducedMotion ? (
              <span aria-hidden="true" className="lp-shimmer-sweep" />
            ) : null}

            {/* Top corner index */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <PokerCardSuitCrest
                  suitIndex={faceVariation.suitIndex}
                  crestIndex={faceVariation.crestIndex}
                  palette={faceVariation.palette}
                  sizePx={16}
                />
                <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300">
                  #{cardIndex}
                </span>
              </div>
              <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Win
              </span>
            </div>

            {/* Center label + seeded suit crest */}
            <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-1.5 px-1">
              <PokerCardSuitCrest
                suitIndex={faceVariation.suitIndex}
                crestIndex={faceVariation.crestIndex}
                palette={faceVariation.palette}
                sizePx={26}
              />
              <span className="line-clamp-3 text-sm font-bold leading-snug tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
                {revealed?.label ?? ""}
              </span>
            </div>

            {/* Bottom foil stats */}
            <div className="relative z-10 font-mono text-[10px] font-semibold tabular-nums text-zinc-600 dark:text-zinc-300">
              {revealed && oddsPercent !== null
                ? `W ${formatWeight(getFlipCardWeight(revealed))} · ${oddsPercent.toFixed(1)}%`
                : ""}
            </div>
          </div>
        </motion.div>
      </button>
    </motion.div>
  );
}
