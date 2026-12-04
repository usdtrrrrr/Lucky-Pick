// modes/gift-box/GiftBoxComfortableStage.tsx — Comfortable-density gift box grid and unboxing readout
"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult, PoolItem } from "@/types";
import {
  getGiftBoxWeight,
  type GiftBoxRarityTier,
  type GiftBoxSlot,
} from "./gift-box.logic";
import { GiftBoxTile } from "./GiftBoxTile";
import type { GiftBoxPhase } from "./useGiftBox";

interface GiftBoxComfortableStageProps {
  boxes: GiftBoxSlot[];
  round: number;
  phase: GiftBoxPhase;
  activeSlotId: string | null;
  probabilitiesByItemId: Record<string, number>;
  tiersByItemId: Record<string, GiftBoxRarityTier>;
  winningItem: PoolItem | null;
  winningTier: GiftBoxRarityTier | null;
  lastResult: ModePickResult | null;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  onSelect: (slotId: string) => void;
  onShakeComplete: (slotId: string, round: number) => void;
  onRevealComplete: (slotId: string, round: number) => void;
}

export function GiftBoxComfortableStage({
  boxes,
  round,
  phase,
  activeSlotId,
  probabilitiesByItemId,
  tiersByItemId,
  winningItem,
  winningTier,
  lastResult,
  isRecording,
  prefersReducedMotion,
  onSelect,
  onShakeComplete,
  onRevealComplete,
}: GiftBoxComfortableStageProps) {
  return (
    <div className="flex flex-col gap-6 border-b border-zinc-200 bg-zinc-50/70 px-5 py-7 dark:border-zinc-800 dark:bg-zinc-950/40">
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
          const isDimmed = phase !== "ready" && activeSlotId !== box.slotId;

          return (
            <GiftBoxTile
              key={box.slotId}
              box={box}
              round={round}
              tier={tier}
              oddsPercent={oddsPercent}
              disabled={phase !== "ready" || isRecording}
              isDimmed={isDimmed}
              prefersReducedMotion={prefersReducedMotion}
              onSelect={onSelect}
              onShakeComplete={onShakeComplete}
              onRevealComplete={onRevealComplete}
            />
          );
        })}
      </motion.div>

      <div className="min-h-[60px] text-center">
        <AnimatePresence mode="wait">
          {phase === "shaking" || phase === "opening" ? (
            <motion.div
              key="gift-unboxing"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="space-y-1"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {phase === "shaking" ? "Shaking box" : "Opening lid"}
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Weighted crypto draw decides your prize
              </p>
            </motion.div>
          ) : winningItem && lastResult ? (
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
