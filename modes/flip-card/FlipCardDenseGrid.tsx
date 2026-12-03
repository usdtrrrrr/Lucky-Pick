// modes/flip-card/FlipCardDenseGrid.tsx — Self-fitting compact/dense flip-card grid with number-only tiles and large reveal spotlight
"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import { computeTileGridLayout } from "@/lib/pick/tile-grid-layout";
import type { ModePickResult, PoolItem } from "@/types";
import { getFlipCardWeight, type FlipCardSlot } from "./flip-card.logic";
import type { FlipCardPhase } from "./useFlipCard";

interface FlipCardDenseGridProps {
  cards: FlipCardSlot[];
  round: number;
  phase: FlipCardPhase;
  activeSlotId: string | null;
  winningItem: PoolItem | null;
  lastResult: ModePickResult | null;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  onSelect: (slotId: string) => void;
  onFlipComplete: (slotId: string) => void;
}

function getNumberSizeClass(tileWidth: number): string {
  if (tileWidth < 54) return "text-xs";
  if (tileWidth < 76) return "text-sm";
  if (tileWidth < 104) return "text-base";
  return "text-lg";
}

export function FlipCardDenseGrid({
  cards,
  round,
  phase,
  activeSlotId,
  winningItem,
  lastResult,
  isRecording,
  prefersReducedMotion,
  onSelect,
  onFlipComplete,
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

  const activeCard = useMemo(
    () => cards.find((card) => card.slotId === activeSlotId) ?? null,
    [activeSlotId, cards]
  );
  const numberSizeClass = getNumberSizeClass(layout.tileWidth);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden border-b border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/40">
      <div
        ref={ref}
        className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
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
            const isDimmed =
              phase !== "ready" && activeSlotId !== slot.slotId;
            const revealed = slot.revealedItem;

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
                      ? `Card ${slot.slotNumber} revealed: ${revealed.label}`
                      : `Flip card ${slot.slotNumber}`
                  }
                  className={`group relative block h-full w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 disabled:cursor-default dark:focus-visible:outline-emerald-400 ${
                    isDimmed ? "opacity-40" : "opacity-100"
                  } transition-opacity duration-150`}
                >
                  <motion.div
                    initial={false}
                    animate={{ rotateY: slot.isFlipped ? 180 : 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.48, ease: [0.16, 1, 0.3, 1] }
                    }
                    onAnimationComplete={() => {
                      if (slot.isFlipped) {
                        onFlipComplete(slot.slotId);
                      }
                    }}
                    className="relative h-full w-full [transform-style:preserve-3d]"
                  >
                    <div className="absolute inset-0 flex items-center justify-center rounded-lg border border-zinc-300 bg-white transition-colors duration-150 [backface-visibility:hidden] group-hover:not-disabled:border-emerald-600 group-hover:not-disabled:bg-emerald-50/50 dark:border-zinc-700 dark:bg-zinc-900 dark:group-hover:not-disabled:border-emerald-400 dark:group-hover:not-disabled:bg-emerald-950/40">
                      <span
                        className={`font-mono font-semibold tabular-nums text-zinc-700 group-hover:not-disabled:text-emerald-700 dark:text-zinc-200 dark:group-hover:not-disabled:text-emerald-300 ${numberSizeClass}`}
                      >
                        {slot.slotNumber}
                      </span>
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-emerald-600 bg-emerald-500 text-white [transform:rotateY(180deg)] [backface-visibility:hidden] dark:border-emerald-300 dark:bg-emerald-500 dark:text-zinc-950">
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-mono text-[11px] font-semibold tabular-nums">
                        #{slot.slotNumber}
                      </span>
                    </div>
                  </motion.div>
                </button>
              </div>
            );
          })}
        </motion.div>
      </div>

      <AnimatePresence>
        {phase === "revealed" && winningItem && lastResult ? (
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
              <p className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Card #{activeCard?.slotNumber ?? "?"} revealed
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-zinc-50">
                {winningItem.label}
              </p>
              <p className="mt-2 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                Weight {formatWeight(getFlipCardWeight(winningItem))} ·{" "}
                {(
                  (lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100
                ).toFixed(1)}
                % base odds
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
