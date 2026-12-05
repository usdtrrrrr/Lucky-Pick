// modes/flip-card/FlipCardDenseGrid.tsx — Self-fitting compact/dense flip-card grid with showcase face, shuffle, and clamped popout
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useElementSize } from "@/hooks";
import type { PickFlowStage } from "@/lib/pick/pick-stage-machine";
import { computeClampedPopoutRect, type StageRect } from "@/lib/pick/popout-rect";
import type { ShufflePlan } from "@/lib/pick/shuffle-plan";
import { computeTileGridLayout } from "@/lib/pick/tile-grid-layout";
import type { PoolItem } from "@/types";
import type { FlipCardSlot } from "./flip-card.logic";
import type { FlipCardPhase } from "./flip-card-pacing";
import { FlipCardDenseTile } from "./FlipCardDenseTile";
import { FlipCardPopoutCard } from "./FlipCardPopoutCard";

interface FlipCardDenseGridProps {
  cards: FlipCardSlot[];
  round: number;
  stage: PickFlowStage;
  phase: FlipCardPhase;
  activeSlotId: string | null;
  liftDurationMs: number;
  turnDurationMs: number;
  winningItem: PoolItem | null;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  shufflePlan?: ShufflePlan | null;
  onGridColumnsChange?: (columns: number) => void;
  onSelect: (slotId: string) => void;
}

export function FlipCardDenseGrid({
  cards,
  round,
  stage,
  phase,
  activeSlotId,
  liftDurationMs,
  turnDurationMs,
  winningItem,
  isRecording,
  prefersReducedMotion,
  shufflePlan,
  onGridColumnsChange,
  onSelect,
}: FlipCardDenseGridProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>(880, 420);

  const layout = useMemo(
    () =>
      computeTileGridLayout({
        itemCount: cards.length,
        stageWidth: width,
        stageHeight: height,
        aspectRatio: 0.84,
        maxTileWidth: 140,
        maxTileHeight: 168,
      }),
    [cards.length, height, width]
  );

  useEffect(() => {
    onGridColumnsChange?.(layout.columns);
  }, [layout.columns, onGridColumnsChange]);

  const activeIndex = useMemo(
    () => cards.findIndex((card) => card.slotId === activeSlotId),
    [activeSlotId, cards]
  );

  const popout = useMemo(() => {
    if (stage !== "revealed" || phase !== "revealed" || activeIndex < 0 || !winningItem) return null;
    const col = activeIndex % layout.columns;
    const row = Math.floor(activeIndex / layout.columns);
    const gridLeft = Math.max(0, (width - layout.totalWidth) / 2);
    const gridTop = Math.max(0, (height - layout.totalHeight) / 2);
    const cellRect: StageRect = {
      x: gridLeft + col * (layout.tileWidth + layout.gap),
      y: gridTop + row * (layout.tileHeight + layout.gap),
      width: layout.tileWidth,
      height: layout.tileHeight,
    };
    const popoutRect = computeClampedPopoutRect(
      cellRect,
      { width, height },
      { scale: 1.85, minWidth: 132, minHeight: 158, padding: 10 }
    );
    return { cellRect, popoutRect };
  }, [activeIndex, height, layout, phase, stage, width, winningItem]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-transparent p-3">
      <div
        ref={ref}
        className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
      >
        <motion.div
          key={`dense-deck-round-${round}`}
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
          {cards.map((slot) => {
            const isActive = activeSlotId === slot.slotId;
            const isDimmed = stage === "revealed" && phase !== "ready" && !isActive;
            const shuffleKeyframes = shufflePlan?.plansBySlotId[slot.slotId]?.keyframes;

            return (
              <FlipCardDenseTile
                key={slot.slotId}
                slot={slot}
                stage={stage}
                phase={phase}
                isActive={isActive}
                isDimmed={isDimmed}
                tileWidth={layout.tileWidth}
                tileHeight={layout.tileHeight}
                liftDurationMs={liftDurationMs}
                turnDurationMs={turnDurationMs}
                prefersReducedMotion={prefersReducedMotion}
                shuffleKeyframes={shuffleKeyframes}
                onSelect={onSelect}
                disabled={stage !== "ready" || isRecording}
              />
            );
          })}
        </motion.div>

        <AnimatePresence>
          {popout && winningItem ? (
            <FlipCardPopoutCard
              key={`popout-${winningItem.id}-${round}`}
              winningItem={winningItem}
              cellRect={popout.cellRect}
              popoutRect={popout.popoutRect}
              prefersReducedMotion={prefersReducedMotion}
            />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
