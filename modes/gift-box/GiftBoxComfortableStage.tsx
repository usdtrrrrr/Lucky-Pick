// modes/gift-box/GiftBoxComfortableStage.tsx — Comfortable-density gift box grid with showcase tags, hop shuffle, and unboxing readout
"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { PickFlowStage } from "@/lib/pick/pick-stage-machine";
import type { ShufflePlan } from "@/lib/pick/shuffle-plan";
import type { ModePickResult, PoolItem } from "@/types";
import {
  getGiftBoxWeight,
  type GiftBoxRarityTier,
  type GiftBoxSlot,
} from "./gift-box.logic";
import type { GiftBoxPhase, GiftBoxPhaseDurations } from "./gift-box.types";
import { GiftBoxTile } from "./GiftBoxTile";

interface GiftBoxComfortableStageProps {
  boxes: GiftBoxSlot[];
  round: number;
  stage: PickFlowStage;
  phase: GiftBoxPhase;
  activeSlotId: string | null;
  probabilitiesByItemId: Record<string, number>;
  tiersByItemId: Record<string, GiftBoxRarityTier>;
  phaseDurations: GiftBoxPhaseDurations;
  winningItem: PoolItem | null;
  winningTier: GiftBoxRarityTier | null;
  lastResult: ModePickResult | null;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  shufflePlan?: ShufflePlan | null;
  onSelect: (slotId: string) => void;
}

const ACTIVE_STATUS_LABEL: Record<string, string> = {
  shaking: "Shaking box...",
  "pre-pop": "Latch strained...",
  opening: "Popping lid & rays...",
  rising: "Prize rising...",
  beat: "Holding reveal beat...",
};

export function GiftBoxComfortableStage({
  boxes,
  round,
  stage,
  phase,
  activeSlotId,
  probabilitiesByItemId,
  tiersByItemId,
  phaseDurations,
  winningItem,
  winningTier,
  lastResult,
  isRecording,
  prefersReducedMotion,
  shufflePlan,
  onSelect,
}: GiftBoxComfortableStageProps) {
  const activeCopy =
    stage === "showcase"
      ? "All gift boxes open in showcase mode. Tap 'Wrap & shuffle' to begin."
      : stage === "flipDown"
        ? "Wrapping boxes and folding gift tags..."
        : stage === "shuffle"
          ? "Hopping boxes to new positions..."
          : ACTIVE_STATUS_LABEL[phase] ?? null;

  return (
    <div className="flex flex-col gap-6 bg-transparent px-5 py-7">
      <motion.div
        key={`gift-round-${round}`}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4"
      >
        {boxes.map((box) => {
          const prize = box.revealedItem;
          const tier = prize ? (tiersByItemId[prize.id] ?? null) : null;
          const oddsPercent = prize
            ? (probabilitiesByItemId[prize.id] ?? 0) * 100
            : null;
          const isDimmed = stage === "revealed" && phase !== "ready" && activeSlotId !== box.slotId;
          const shuffleKeyframes = shufflePlan?.plansBySlotId[box.slotId]?.keyframes;

          return (
            <GiftBoxTile
              key={box.slotId}
              box={box}
              stage={stage}
              tier={tier}
              oddsPercent={oddsPercent}
              phaseDurations={phaseDurations}
              disabled={stage !== "ready" || isRecording}
              isDimmed={isDimmed}
              prefersReducedMotion={prefersReducedMotion}
              shuffleKeyframes={shuffleKeyframes}
              onSelect={onSelect}
            />
          );
        })}
      </motion.div>

      <div className="min-h-[60px] text-center">
        <AnimatePresence mode="wait">
          {activeCopy ? (
            <motion.div
              key={`gift-unboxing-${stage}-${phase}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="space-y-1"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {activeCopy}
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Weighted crypto draw decides your prize
              </p>
            </motion.div>
          ) : winningItem && lastResult && stage === "revealed" ? (
            <motion.div
              key={lastResult.executedAt}
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Prize unboxed
              </p>
              <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                {winningItem.label}
              </p>
              <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                {winningTier ? `${winningTier} tier · ` : ""}Weight{" "}
                {formatWeight(getGiftBoxWeight(winningItem))} ·{" "}
                {((lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100).toFixed(1)}
                % share
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="gift-ready"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="space-y-1"
            >
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Select a sealed gift box
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Tap any box to run a weighted prize draw, pop the lid open, and
                record the result in pick history.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
