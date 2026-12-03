"use client";

import { RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import {
  getGiftBoxWeight,
  type GiftBoxRarityTier,
} from "./gift-box.logic";
import { GiftBoxTile } from "./GiftBoxTile";
import { useGiftBox } from "./useGiftBox";

const TIER_TEXT_CLASSES: Record<GiftBoxRarityTier, string> = {
  Legendary: "text-amber-700 dark:text-amber-400",
  Epic: "text-emerald-700 dark:text-emerald-400",
  Rare: "text-sky-700 dark:text-sky-400",
  Common: "text-zinc-600 dark:text-zinc-400",
};

export function GiftBoxView({
  pool,
  isRecording,
  onPickComplete,
}: ModeRendererProps) {
  const { triggerCelebration } = useCelebration();

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      triggerCelebration();
      await onPickComplete(result);
    },
    [onPickComplete, triggerCelebration]
  );

  const {
    boxes,
    round,
    phase,
    activeSlotId,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    tiersByItemId,
    prefersReducedMotion,
    handleSelectBox,
    handleShakeComplete,
    handleRevealComplete,
    handleResetBoxes,
  } = useGiftBox({ pool, isRecording, onPickComplete: handlePickComplete });

  const winningItem = lastResult?.selectedItems[0] ?? null;
  const winningTier = winningItem ? (tiersByItemId[winningItem.id] ?? null) : null;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Gift Box</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {boxes.length} boxes
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetBoxes}
          disabled={
            pool.items.length < 2 ||
            phase === "shaking" ||
            phase === "opening" ||
            isRecording
          }
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{phase === "opened" ? "Reseal boxes" : "Shuffle boxes"}</span>
        </button>
      </div>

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
            const isDimmed =
              phase !== "ready" && activeSlotId !== box.slotId;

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
                onSelect={handleSelectBox}
                onShakeComplete={handleShakeComplete}
                onRevealComplete={handleRevealComplete}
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
                  {(
                    (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) *
                    100
                  ).toFixed(1)}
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
                  Tap any box to run a weighted prize draw, pop the lid open,
                  and record the result in pick history.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between px-5 py-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span>Prize pool &amp; rarity tiers</span>
          <div className="flex items-center gap-5">
            <span className="w-20 text-right">Tier</span>
            <span className="w-14 text-right">Weight</span>
            <span className="w-14 text-right">Share</span>
          </div>
        </div>

        <ul
          role="list"
          className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800"
        >
          {pool.items.map((item) => {
            const isPicked =
              phase === "opened" && winningItem?.id === item.id;
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;
            const tier = tiersByItemId[item.id] ?? "Common";

            return (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-4 px-5 py-2.5 text-sm transition-colors duration-150 ${
                  isPicked
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <span className="truncate font-medium">{item.label}</span>
                <div className="flex items-center gap-5 shrink-0 text-xs">
                  <span
                    className={`w-20 text-right font-medium ${TIER_TEXT_CLASSES[tier]}`}
                  >
                    {tier}
                  </span>
                  <span className="w-14 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
                    {formatWeight(getGiftBoxWeight(item))}
                  </span>
                  <span className="w-14 text-right font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {odds.toFixed(1)}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
