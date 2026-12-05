// modes/flip-card/FlipCardDenseGrid.tsx — Self-fitting compact/dense flip-card grid with on-card name reveal and clamped in-place popout
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { FittedTileName } from "@/components";
import { useElementSize } from "@/hooks";
import { getSeededArtVariation } from "@/lib/art";
import { computeClampedPopoutRect, type StageRect } from "@/lib/pick/popout-rect";
import { computeTileGridLayout } from "@/lib/pick/tile-grid-layout";
import type { PoolItem } from "@/types";
import type { FlipCardSlot } from "./flip-card.logic";
import type { FlipCardPhase } from "./flip-card-pacing";
import { FlipCardPopoutCard } from "./FlipCardPopoutCard";
import { PokerCardBackSvg } from "./PokerCardBackSvg";

interface FlipCardDenseGridProps {
  cards: FlipCardSlot[];
  round: number;
  phase: FlipCardPhase;
  activeSlotId: string | null;
  liftDurationMs: number;
  turnDurationMs: number;
  winningItem: PoolItem | null;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  onGridColumnsChange?: (columns: number) => void;
  onSelect: (slotId: string) => void;
}

function getDenseMotion(
  isActive: boolean,
  isFlipped: boolean,
  phase: FlipCardPhase,
  liftDurationMs: number,
  turnDurationMs: number,
  prefersReducedMotion: boolean
) {
  if (!isActive || prefersReducedMotion) {
    return {
      animate: { rotateY: isFlipped ? 180 : 0, scale: 1 },
      transition: prefersReducedMotion ? { duration: 0.01 } : { duration: 0.2 },
    };
  }
  switch (phase) {
    case "lifting":
      return {
        animate: { rotateY: 72, scale: 1.08 },
        transition: { duration: Math.max(0.18, liftDurationMs / 1000) },
      };
    case "edge-pause":
      return {
        animate: { rotateY: 90, scale: 1.12 },
        transition: { duration: 0.2 },
      };
    case "turning":
      return {
        animate: { rotateY: 180, scale: 1.06 },
        transition: {
          duration: Math.max(0.18, turnDurationMs / 1000),
          ease: [0.08, 0.85, 0.2, 1] as const,
        },
      };
    default:
      return {
        animate: { rotateY: isFlipped ? 180 : 0, scale: 1 },
        transition: { duration: 0.18 },
      };
  }
}

export function FlipCardDenseGrid({
  cards,
  round,
  phase,
  activeSlotId,
  liftDurationMs,
  turnDurationMs,
  winningItem,
  isRecording,
  prefersReducedMotion,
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
    if (phase !== "revealed" || activeIndex < 0 || !winningItem) return null;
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
  }, [activeIndex, height, layout, phase, width, winningItem]);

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
            const isDimmed = phase !== "ready" && !isActive;
            const revealed = slot.revealedItem;
            const tileMotion = getDenseMotion(
              isActive,
              slot.isFlipped,
              phase,
              liftDurationMs,
              turnDurationMs,
              prefersReducedMotion
            );

            return (
              <div
                key={slot.slotId}
                className="h-full w-full [perspective:800px]"
              >
                <button
                  type="button"
                  onClick={() => onSelect(slot.slotId)}
                  disabled={phase !== "ready" || isRecording}
                  aria-pressed={slot.isFlipped}
                  aria-label={
                    slot.isFlipped && revealed
                      ? `Card revealed: ${revealed.label}`
                      : `Flip card ${slot.slotNumber}`
                  }
                  className={`group relative block h-full w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 disabled:cursor-default dark:focus-visible:outline-emerald-400 ${
                    !isActive && slot.isFlipped
                      ? "opacity-60"
                      : isDimmed
                        ? "opacity-40"
                        : "opacity-100"
                  } transition-opacity duration-200`}
                >
                  <motion.div
                    initial={false}
                    animate={tileMotion.animate}
                    transition={tileMotion.transition}
                    className="relative h-full w-full [transform-style:preserve-3d]"
                  >
                    <div className="absolute inset-0 overflow-hidden rounded-lg [backface-visibility:hidden]">
                      <PokerCardBackSvg
                        seedId={slot.slotId}
                        slotNumber={slot.slotNumber}
                        palette={getSeededArtVariation(slot.slotId).palette}
                        patternIndex={0}
                        detail="simple"
                      />
                    </div>

                    <div
                      className={`absolute inset-0 flex items-center justify-center rounded-lg border-2 ${
                        isActive
                          ? "border-amber-300 bg-gradient-to-br from-amber-50 via-white to-amber-100 text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.65)] dark:from-zinc-900 dark:via-zinc-950 dark:to-amber-950/45 dark:text-zinc-50"
                          : "border-zinc-300/80 bg-white/95 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100"
                      } [transform:rotateY(180deg)] [backface-visibility:hidden]`}
                    >
                      {revealed ? (
                        <FittedTileName
                          label={revealed.label}
                          tileWidth={layout.tileWidth}
                          tileHeight={layout.tileHeight}
                          className={
                            isActive
                              ? "text-zinc-950 dark:text-zinc-50"
                              : "text-zinc-800 dark:text-zinc-100"
                          }
                        />
                      ) : null}
                    </div>
                  </motion.div>
                </button>
              </div>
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
