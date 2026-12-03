// modes/gift-box/GiftBoxDenseGrid.tsx — Self-fitting compact/dense gift-box grid with number-only tiles and large reveal spotlight
"use client";

import { Gift } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import { computeTileGridLayout } from "@/lib/pick/tile-grid-layout";
import type { ModePickResult, PoolItem } from "@/types";
import {
  getGiftBoxWeight,
  type GiftBoxRarityTier,
  type GiftBoxSlot,
} from "./gift-box.logic";
import type { GiftBoxPhase } from "./useGiftBox";

interface GiftBoxDenseGridProps {
  boxes: GiftBoxSlot[];
  round: number;
  phase: GiftBoxPhase;
  activeSlotId: string | null;
  winningItem: PoolItem | null;
  winningTier: GiftBoxRarityTier | null;
  lastResult: ModePickResult | null;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  onSelect: (slotId: string) => void;
  onShakeComplete: (slotId: string, round: number) => void;
  onRevealComplete: (slotId: string, round: number) => void;
}

const TIER_BADGE_CLASSES: Record<GiftBoxRarityTier, string> = {
  Legendary:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  Epic: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  Rare: "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  Common:
    "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

function getNumberSizeClass(tileWidth: number): string {
  if (tileWidth < 54) return "text-xs";
  if (tileWidth < 76) return "text-sm";
  if (tileWidth < 104) return "text-base";
  return "text-lg";
}

export function GiftBoxDenseGrid({
  boxes,
  round,
  phase,
  activeSlotId,
  winningItem,
  winningTier,
  lastResult,
  isRecording,
  prefersReducedMotion,
  onSelect,
  onShakeComplete,
  onRevealComplete,
}: GiftBoxDenseGridProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>(880, 420);

  const layout = useMemo(
    () =>
      computeTileGridLayout({
        itemCount: boxes.length,
        stageWidth: width,
        stageHeight: height,
        aspectRatio: 1,
        maxTileWidth: 148,
        maxTileHeight: 148,
      }),
    [boxes.length, height, width]
  );

  const activeBox = useMemo(
    () => boxes.find((box) => box.slotId === activeSlotId) ?? null,
    [activeSlotId, boxes]
  );
  const numberSizeClass = getNumberSizeClass(layout.tileWidth);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden border-b border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/40">
      <div
        ref={ref}
        className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
      >
        <motion.div
          key={`dense-gift-round-${round}`}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${layout.columns}, ${layout.tileWidth}px)`,
            gridAutoRows: `${layout.tileHeight}px`,
            gap: `${layout.gap}px`,
            width: `${layout.totalWidth}px`,
            height: `${layout.totalHeight}px`,
          }}
        >
          {boxes.map((box) => {
            const isShaking = box.state === "shaking";
            const isOpening = box.state === "opening";
            const isOpen = isOpening || box.state === "opened";
            const isDimmed = phase !== "ready" && activeSlotId !== box.slotId;
            const prize = box.revealedItem;

            return (
              <button
                key={box.slotId}
                type="button"
                onClick={() => onSelect(box.slotId)}
                disabled={phase !== "ready" || isRecording}
                aria-pressed={isOpen}
                aria-label={
                  isOpen && prize
                    ? `Box ${box.boxNumber} opened: ${prize.label}`
                    : `Open gift box ${box.boxNumber}`
                }
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-lg border transition-[border-color,background-color,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 disabled:cursor-default dark:focus-visible:outline-emerald-400 ${
                  isOpen
                    ? "border-emerald-600 bg-emerald-500 text-white dark:border-emerald-300 dark:bg-emerald-500 dark:text-zinc-950"
                    : "border-zinc-300 bg-white hover:not-disabled:border-emerald-600 hover:not-disabled:bg-emerald-50/50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:not-disabled:border-emerald-400 dark:hover:not-disabled:bg-emerald-950/40"
                } ${isDimmed ? "opacity-40" : "opacity-100"}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-full shrink-0 ${
                    isOpen
                      ? "bg-emerald-700/35 dark:bg-zinc-950/25"
                      : "bg-emerald-500/20 group-hover:not-disabled:bg-emerald-500/40 dark:bg-emerald-400/20"
                  }`}
                />
                <div className="flex flex-1 items-center justify-center">
                  {isOpen ? (
                    <motion.div
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }
                      }
                      onAnimationComplete={() => {
                        if (isOpening) {
                          onRevealComplete(box.slotId, round);
                        }
                      }}
                      className="flex flex-col items-center justify-center gap-0.5"
                    >
                      <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="font-mono text-[11px] font-semibold tabular-nums">
                        #{box.boxNumber}
                      </span>
                    </motion.div>
                  ) : (
                    <motion.span
                      animate={
                        isShaking && !prefersReducedMotion
                          ? {
                              x: [0, -4, 4, -3, 3, -1, 0],
                              rotate: [0, -4, 4, -3, 3, -1, 0],
                            }
                          : { x: 0, rotate: 0 }
                      }
                      transition={{ duration: 0.42, ease: "easeInOut" }}
                      onAnimationComplete={() => {
                        if (isShaking) {
                          onShakeComplete(box.slotId, round);
                        }
                      }}
                      className={`font-mono font-semibold tabular-nums text-zinc-700 group-hover:not-disabled:text-emerald-700 dark:text-zinc-200 dark:group-hover:not-disabled:text-emerald-300 ${numberSizeClass}`}
                    >
                      {box.boxNumber}
                    </motion.span>
                  )}
                </div>
              </button>
            );
          })}
        </motion.div>
      </div>

      <AnimatePresence>
        {phase === "opened" && winningItem && lastResult ? (
          <motion.div
            key={lastResult.executedAt}
            initial={
              prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-4"
          >
            <div className="max-w-lg rounded-2xl border-2 border-emerald-600 bg-white/95 px-6 py-5 text-center shadow-xl backdrop-blur-sm dark:border-emerald-400 dark:bg-zinc-900/95">
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Box #{activeBox?.boxNumber ?? "?"} opened
                </span>
                {winningTier ? (
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${TIER_BADGE_CLASSES[winningTier]}`}
                  >
                    {winningTier}
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-zinc-50">
                {winningItem.label}
              </p>
              <p className="mt-2 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                Weight {formatWeight(getGiftBoxWeight(winningItem))} ·{" "}
                {(
                  (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100
                ).toFixed(1)}
                % share
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
