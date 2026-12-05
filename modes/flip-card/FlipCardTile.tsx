// modes/flip-card/FlipCardTile.tsx — Poker-style card tile with showcase face, wave flipDown, shuffle, and slow-lift reveal
"use client";

import { motion } from "motion/react";
import { FittedTileName } from "@/components";
import { getSeededArtVariation } from "@/lib/art";
import type { PickFlowStage } from "@/lib/pick/pick-stage-machine";
import type { TileShuffleTransform } from "@/lib/pick/shuffle-plan";
import type { FlipCardSlot } from "./flip-card.logic";
import type { FlipCardPhase } from "./flip-card-pacing";
import { PokerCardBackSvg } from "./PokerCardBackSvg";
import { PokerCardSuitCrest } from "./PokerCardSuitCrest";

interface FlipCardTileProps {
  slot: FlipCardSlot;
  stage: PickFlowStage;
  totalSlots: number;
  oddsPercent: number | null;
  phase: FlipCardPhase;
  isActive: boolean;
  isWinnerRevealed: boolean;
  popoutTransform: { x: number; y: number; scale: number } | null;
  liftDurationMs: number;
  turnDurationMs: number;
  disabled: boolean;
  isDimmed: boolean;
  prefersReducedMotion: boolean;
  shuffleKeyframes?: TileShuffleTransform;
  onRegisterTileEl?: (slotId: string, el: HTMLButtonElement | null) => void;
  onSelect: (slotId: string) => void;
}

export function FlipCardTile({
  slot,
  stage,
  totalSlots,
  phase,


  isActive,
  isWinnerRevealed,
  popoutTransform,
  liftDurationMs,
  turnDurationMs,
  disabled,
  isDimmed,
  prefersReducedMotion,
  shuffleKeyframes,
  onRegisterTileEl,
  onSelect,
}: FlipCardTileProps) {
  const isShowcase = stage === "showcase";
  const isShuffle = stage === "shuffle";
  const isFaceUp = isShowcase || slot.isFlipped;
  const revealed = slot.revealedItem;
  const backVariation = getSeededArtVariation(slot.slotId);
  const faceVariation = getSeededArtVariation(revealed?.id ?? slot.slotId);

  const cardMotion = isShuffle && shuffleKeyframes && !prefersReducedMotion
    ? {
        animate: {
          x: shuffleKeyframes.x,
          y: shuffleKeyframes.y,
          rotate: shuffleKeyframes.rotate,
          scale: shuffleKeyframes.scale,
          rotateY: 0,
        },
        transition: { duration: 1.4, ease: "easeInOut" as const },
      }
    : !isActive || prefersReducedMotion
      ? {
          animate: { rotateY: isFaceUp ? 180 : 0, y: 0, scale: 1, x: 0, rotate: 0 },
          transition: prefersReducedMotion ? { duration: 0.01 } : { duration: 0.22 },
        }
      : phase === "lifting"
        ? {
            animate: { rotateY: 72, y: -14, scale: 1.04, x: 0, rotate: 0 },
            transition: { duration: Math.max(0.18, liftDurationMs / 1000), ease: [0.42, 0, 0.58, 1] as const },
          }
        : phase === "edge-pause"
          ? {
              animate: { rotateY: 90, y: -16, scale: 1.06, x: 0, rotate: 0 },
              transition: { duration: 0.22, ease: "easeOut" as const },
            }
          : phase === "turning"
            ? {
                animate: { rotateY: 180, y: -6, scale: 1.04, x: 0, rotate: 0 },
                transition: { duration: Math.max(0.18, turnDurationMs / 1000), ease: [0.08, 0.85, 0.2, 1] as const },
              }
            : {
                animate: { rotateY: 180, y: 0, scale: 1.03, x: 0, rotate: 0 },
                transition: { duration: 0.16, ease: "easeOut" as const },
              };

  const centerOffset = slot.slotNumber - 1 - (totalSlots - 1) / 2;
  const dealRotate = centerOffset * 2.2;
  const dealDelay = Math.min(0.28, (slot.slotNumber - 1) * 0.035);

  const animateWrapper = popoutTransform
    ? { opacity: 1, x: popoutTransform.x, y: popoutTransform.y, rotate: 0, scale: popoutTransform.scale }
    : { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20, rotate: dealRotate * 1.4, scale: 0.9 }}
      animate={animateWrapper}
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : popoutTransform
            ? { type: "spring", stiffness: 340, damping: 24 }
            : { duration: 0.36, delay: dealDelay, ease: [0.16, 1, 0.3, 1] }
      }
      className={`[perspective:1000px] ${isWinnerRevealed ? "relative z-30" : ""}`}
    >
      <button
        ref={(el) => onRegisterTileEl?.(slot.slotId, el)}
        type="button"
        onClick={() => onSelect(slot.slotId)}
        disabled={disabled || stage !== "ready"}
        aria-pressed={isFaceUp}
        aria-label={
          isFaceUp && revealed
            ? `Card: ${revealed.label}`
            : `Face-down card ${slot.slotNumber}`
        }
        className={`group relative block aspect-[3/4] min-h-[140px] w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-default ${
          !isActive && slot.isFlipped && stage === "revealed"
            ? "opacity-60"
            : isDimmed
              ? "opacity-45"
              : "opacity-100"
        } transition-opacity duration-200`}
      >
        <motion.div
          initial={false}
          animate={cardMotion.animate}
          transition={cardMotion.transition}
          className="relative h-full w-full [transform-style:preserve-3d]"
        >
          <div className="absolute inset-0 overflow-hidden rounded-xl border border-zinc-300 shadow-sm transition-transform duration-150 [backface-visibility:hidden] group-hover:not-disabled:-translate-y-1 group-hover:not-disabled:shadow-md dark:border-zinc-700">
            <PokerCardBackSvg
              seedId={slot.slotId}
              slotNumber={slot.slotNumber}
              palette={backVariation.palette}
              patternIndex={backVariation.patternIndex}
              detail="full"
            />
          </div>

          <div
            className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 p-3 text-center [transform:rotateY(180deg)] [backface-visibility:hidden] ${
              isActive
                ? "border-amber-400 bg-gradient-to-br from-amber-50 via-white to-amber-100/80 shadow-[0_0_28px_rgba(245,158,11,0.72)] ring-2 ring-amber-300 dark:from-zinc-900 dark:via-zinc-950 dark:to-amber-950/35"
                : isShowcase
                  ? "border-amber-400/80 bg-gradient-to-br from-amber-50/90 via-white to-amber-100/70 shadow-sm ring-1 ring-amber-400/50 dark:border-amber-500/60 dark:from-zinc-900 dark:via-zinc-950 dark:to-amber-950/30"
                  : "border-zinc-300/80 bg-zinc-50/95 dark:border-zinc-700 dark:bg-zinc-900/90"
            }`}
          >
            {(isShowcase || (slot.isFlipped && isActive)) && !prefersReducedMotion ? (
              <span aria-hidden="true" className="lp-shimmer-sweep" />
            ) : null}

            <div className="relative z-10 flex w-full flex-col items-center justify-center gap-2">
              <PokerCardSuitCrest
                suitIndex={faceVariation.suitIndex}
                crestIndex={faceVariation.crestIndex}
                palette={faceVariation.palette}
                sizePx={isActive ? 26 : 18}
              />
              {revealed ? (
                <FittedTileName
                  label={revealed.label}
                  tileWidth={136}
                  tileHeight={148}
                  fitOptions={{ maxFontPx: 18, reserveTopPx: isActive ? 28 : 20, paddingYRatio: 0.1 }}
                  className={isActive || isShowcase ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-700 dark:text-zinc-300"}
                />
              ) : null}
            </div>
          </div>
        </motion.div>
      </button>
    </motion.div>
  );
}
