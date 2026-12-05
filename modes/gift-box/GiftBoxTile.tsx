// modes/gift-box/GiftBoxTile.tsx — Gift box tile integrating GiftBoxArt, showcase state, hop shuffle, and rarity glow
"use client";

import { motion } from "motion/react";
import type { PickFlowStage } from "@/lib/pick/pick-stage-machine";
import type { TileShuffleTransform } from "@/lib/pick/shuffle-plan";
import type { GiftBoxRarityTier, GiftBoxSlot } from "./gift-box.logic";
import type { GiftBoxPhaseDurations } from "./gift-box.types";
import { GiftBoxArt } from "./GiftBoxArt";

interface GiftBoxTileProps {
  box: GiftBoxSlot;
  stage: PickFlowStage;
  tier: GiftBoxRarityTier | null;
  oddsPercent: number | null;
  phaseDurations: GiftBoxPhaseDurations;
  disabled: boolean;
  isDimmed: boolean;
  prefersReducedMotion: boolean;
  shuffleKeyframes?: TileShuffleTransform;
  onSelect: (slotId: string) => void;
}

const TIER_TEXT_CLASSES: Record<GiftBoxRarityTier, string> = {
  Legendary: "text-amber-700 dark:text-amber-400",
  Epic: "text-emerald-700 dark:text-emerald-400",
  Rare: "text-sky-700 dark:text-sky-400",
  Common: "text-zinc-600 dark:text-zinc-400",
};

export function GiftBoxTile({
  box,
  stage,
  tier,
  oddsPercent,
  phaseDurations,
  disabled,
  isDimmed,
  prefersReducedMotion,
  shuffleKeyframes,
  onSelect,
}: GiftBoxTileProps) {
  const isShowcase = stage === "showcase";
  const isShuffle = stage === "shuffle";
  const boxLabel = String(box.boxNumber).padStart(2, "0");
  const isShaking = box.state === "shaking" || box.state === "pre-pop";
  const isOpen =
    isShowcase || box.state === "opening" || box.state === "rising" || box.state === "opened";
  const prize = box.revealedItem;
  const isLegendary = isOpen && tier === "Legendary";

  const motionAnimate = isShuffle && shuffleKeyframes && !prefersReducedMotion
    ? {
        x: shuffleKeyframes.x,
        y: shuffleKeyframes.y,
        rotate: shuffleKeyframes.rotate,
        scale: shuffleKeyframes.scale,
      }
    : { x: 0, y: 0, rotate: 0, scale: 1 };

  return (
    <motion.div
      animate={motionAnimate}
      transition={
        isShuffle && shuffleKeyframes && !prefersReducedMotion
          ? { duration: 1.4, ease: "easeInOut" }
          : { duration: 0.2 }
      }
      className="h-full w-full"
    >
      <button
        type="button"
        onClick={() => onSelect(box.slotId)}
        disabled={disabled || stage !== "ready"}
        aria-pressed={isOpen}
        aria-label={
          isOpen && prize
            ? `Box ${box.boxNumber}: ${prize.label}`
            : `Open sealed gift box ${box.boxNumber}`
        }
        className={`group relative flex min-h-[168px] w-full flex-col justify-between overflow-hidden rounded-xl border p-3 text-left transition-[border-color,background-color,opacity,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-default ${
          isLegendary
            ? "border-amber-400 bg-amber-50/85 shadow-[0_0_24px_rgba(251,191,36,0.45)] dark:bg-amber-950/40"
            : isOpen
              ? "border-emerald-600 bg-emerald-50/80 dark:border-emerald-400 dark:bg-emerald-950/45"
              : "border-zinc-300 bg-white hover:not-disabled:-translate-y-0.5 hover:not-disabled:border-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:not-disabled:border-emerald-400"
        } ${isDimmed ? "opacity-50" : "opacity-100"}`}
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-zinc-500 dark:text-zinc-400">
            {isShowcase ? "Showcase" : isOpen ? "Opened" : isShaking ? "Opening..." : "Sealed"}
          </span>
          <span className="font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
            {boxLabel}
          </span>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-1">
          <GiftBoxArt
            seedId={box.slotId}
            boxNumber={box.boxNumber}
            detail="full"
            boxState={box.state}
            tier={tier}
            prizeLabel={prize?.label}
            sizePx={78}
            shakeDurationMs={phaseDurations.shakeMs}
            lidPopDurationMs={phaseDurations.lidPopMs}
            prizeRiseDurationMs={phaseDurations.prizeRiseMs}
            prefersReducedMotion={prefersReducedMotion}
            isShowcase={isShowcase}
          />
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
            {box.state === "opened" && oddsPercent !== null
              ? `${oddsPercent.toFixed(1)}% odds`
              : isShowcase
                ? "Tag attached"
                : "Tap to unbox"}
          </span>
          {box.state === "opened" && tier ? (
            <span className={`font-semibold ${TIER_TEXT_CLASSES[tier]}`}>
              {tier}
            </span>
          ) : null}
        </div>
      </button>
    </motion.div>
  );
}
