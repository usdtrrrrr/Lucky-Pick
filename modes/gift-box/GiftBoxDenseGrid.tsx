// modes/gift-box/GiftBoxDenseGrid.tsx — Self-fitting compact/dense gift-box grid with showcase tags, hop shuffle, and rarity reveal
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { FittedTileName } from "@/components";
import { useElementSize } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { PickFlowStage } from "@/lib/pick/pick-stage-machine";
import type { ShufflePlan } from "@/lib/pick/shuffle-plan";
import { computeTileGridLayout } from "@/lib/pick/tile-grid-layout";
import type { ModePickResult, PoolItem } from "@/types";
import {
  getGiftBoxWeight,
  type GiftBoxRarityTier,
  type GiftBoxSlot,
} from "./gift-box.logic";
import type { GiftBoxPhase, GiftBoxPhaseDurations } from "./gift-box.types";
import { GiftBoxArt } from "./GiftBoxArt";

interface GiftBoxDenseGridProps {
  boxes: GiftBoxSlot[];
  round: number;
  stage: PickFlowStage;
  phase: GiftBoxPhase;
  activeSlotId: string | null;
  phaseDurations: GiftBoxPhaseDurations;
  winningItem: PoolItem | null;
  winningTier: GiftBoxRarityTier | null;
  lastResult: ModePickResult | null;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  shufflePlan?: ShufflePlan | null;
  onSelect: (slotId: string) => void;
}

const TIER_BADGE_CLASSES: Record<GiftBoxRarityTier, string> = {
  Legendary:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  Epic: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  Rare: "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  Common:
    "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export function GiftBoxDenseGrid({
  boxes,
  round,
  stage,
  phase,
  activeSlotId,
  phaseDurations,
  winningItem,
  winningTier,
  lastResult,
  isRecording,
  prefersReducedMotion,
  shufflePlan,
  onSelect,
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
  const boxSvgSize = Math.max(
    30,
    Math.min(82, Math.floor(Math.min(layout.tileWidth, layout.tileHeight) * 0.76))
  );
  const isLegendaryWin = winningTier === "Legendary";
  const isShowcase = stage === "showcase";
  const isShuffle = stage === "shuffle";

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-transparent p-3">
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
            const isOpen =
              isShowcase ||
              box.state === "opening" ||
              box.state === "rising" ||
              box.state === "opened";
            const isDimmed = stage === "revealed" && phase !== "ready" && activeSlotId !== box.slotId;
            const prize = box.revealedItem;
            const shuffleKeyframes = shufflePlan?.plansBySlotId[box.slotId]?.keyframes;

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
                key={box.slotId}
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
                  disabled={stage !== "ready" || isRecording}
                  aria-pressed={isOpen}
                  aria-label={
                    isOpen && prize
                      ? `Box ${box.boxNumber}: ${prize.label}`
                      : `Open gift box ${box.boxNumber}`
                  }
                  className={`group relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-lg border transition-[border-color,background-color,opacity,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-400 disabled:cursor-default ${
                    isOpen
                      ? "border-amber-400 bg-amber-50/90 dark:bg-amber-950/50"
                      : "border-zinc-300/80 bg-white hover:not-disabled:scale-[1.03] hover:not-disabled:border-emerald-600 dark:border-zinc-700/80 dark:bg-zinc-900 dark:hover:not-disabled:border-emerald-400"
                  } ${isDimmed ? "opacity-35" : "opacity-100"}`}
                >
                  <GiftBoxArt
                    seedId={box.slotId}
                    boxNumber={box.boxNumber}
                    detail="simple"
                    boxState={box.state}
                    tier={winningTier}
                    sizePx={boxSvgSize}
                    shakeDurationMs={phaseDurations.shakeMs}
                    lidPopDurationMs={phaseDurations.lidPopMs}
                    prizeRiseDurationMs={phaseDurations.prizeRiseMs}
                    prefersReducedMotion={prefersReducedMotion}
                    isShowcase={isShowcase}
                    prizeLabel={prize?.label}
                  />

                  {isShowcase && prize ? (
                    <div className="absolute inset-x-1 bottom-1 z-20 overflow-hidden rounded bg-white/95 px-1 py-0.5 shadow-xs dark:bg-zinc-950/95">
                      <FittedTileName
                        label={prize.label}
                        tileWidth={layout.tileWidth - 8}
                        tileHeight={24}
                        fitOptions={{ minFontPx: 9, maxFontPx: 12, minPaddingX: 2, minPaddingY: 1 }}
                        className="text-zinc-950 dark:text-zinc-50"
                      />
                    </div>
                  ) : null}
                </button>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <AnimatePresence>
        {stage === "revealed" && phase === "opened" && winningItem && lastResult ? (
          <motion.div
            key={lastResult.executedAt}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-4"
          >
            <div
              className={`max-w-lg rounded-2xl border-2 bg-white/95 px-6 py-5 text-center backdrop-blur-sm dark:bg-zinc-900/95 ${
                isLegendaryWin
                  ? "border-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.55)]"
                  : "border-emerald-500 shadow-xl"
              }`}
            >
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
