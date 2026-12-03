"use client";

import { Shuffle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import { useCelebration } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { getFlipCardWeight } from "./flip-card.logic";
import { FlipCardTile } from "./FlipCardTile";
import { useFlipCard } from "./useFlipCard";

export function FlipCardView({
  pool,
  isRecording,
  autoRunToken,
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
    cards,
    round,
    phase,
    activeSlotId,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    prefersReducedMotion,
    handleSelectCard,
    handleFlipAnimationComplete,
    handleReshuffle,
  } = useFlipCard({
    pool,
    isRecording,
    autoRunToken,
    onPickComplete: handlePickComplete,
  });

  const winningItem = lastResult?.selectedItems[0] ?? null;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Flip Card</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {cards.length} cards
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReshuffle}
          disabled={pool.items.length < 2 || isRecording}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{phase === "revealed" ? "Reshuffle deck" : "Reshuffle"}</span>
        </button>
      </div>

      <div className="flex flex-col gap-6 border-b border-zinc-200 bg-zinc-50/70 px-5 py-7 dark:border-zinc-800 dark:bg-zinc-950/40">
        <motion.div
          key={`deck-round-${round}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4"
        >
          {cards.map((slot) => {
            const revealedOdds = slot.revealedItem
              ? (probabilitiesByItemId[slot.revealedItem.id] ?? 0) * 100
              : null;
            const isDimmed =
              phase !== "ready" && activeSlotId !== slot.slotId;

            return (
              <FlipCardTile
                key={slot.slotId}
                slot={slot}
                oddsPercent={revealedOdds}
                disabled={phase !== "ready" || isRecording}
                isDimmed={isDimmed}
                prefersReducedMotion={prefersReducedMotion}
                onSelect={handleSelectCard}
                onFlipComplete={handleFlipAnimationComplete}
              />
            );
          })}
        </motion.div>

        <div className="min-h-[60px] text-center">
          <AnimatePresence mode="wait">
            {phase === "flipping" ? (
              <motion.div
                key="flipping-status"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Flipping card
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Drawing revealed item proportionally by weight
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
                  Card revealed
                </p>
                <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {winningItem.label}
                </p>
                <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Weight {formatWeight(getFlipCardWeight(winningItem))} ·{" "}
                  {(
                    (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) *
                    100
                  ).toFixed(1)}
                  % base odds
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="deck-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="space-y-1"
              >
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Choose a face-down card
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Deck is shuffled cryptographically. Tapping a card runs a
                  weighted draw and saves the result to pick history.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between px-5 py-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span>Card odds</span>
          <div className="flex items-center gap-6">
            <span className="w-16 text-right">Weight</span>
            <span className="w-16 text-right">Odds</span>
          </div>
        </div>

        <ul
          role="list"
          className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800"
        >
          {pool.items.map((item) => {
            const isPicked =
              phase === "revealed" && winningItem?.id === item.id;
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;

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
                <div className="flex items-center gap-6 shrink-0 font-mono text-xs tabular-nums">
                  <span className="w-16 text-right text-zinc-600 dark:text-zinc-300">
                    {formatWeight(getFlipCardWeight(item))}
                  </span>
                  <span className="w-16 text-right text-zinc-500 dark:text-zinc-400">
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
