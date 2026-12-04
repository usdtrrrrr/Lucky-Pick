// modes/flip-card/FlipCardDenseGrid.tsx — Self-fitting compact/dense flip-card grid with number-only tiles and large reveal spotlight
"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import { getSeededArtVariation } from "@/lib/art";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import { computeTileGridLayout } from "@/lib/pick/tile-grid-layout";
import type { ModePickResult, PoolItem } from "@/types";
import { getFlipCardWeight, type FlipCardSlot } from "./flip-card.logic";
import { PokerCardBackSvg } from "./PokerCardBackSvg";
import { PokerCardSuitCrest } from "./PokerCardSuitCrest";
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
  const winVariation = winningItem ? getSeededArtVariation(winningItem.id) : null;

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
                    <div className="absolute inset-0 overflow-hidden rounded-lg [backface-visibility:hidden]">
                      <PokerCardBackSvg
                        seedId={slot.slotId}
                        slotNumber={slot.slotNumber}
                        palette={getSeededArtVariation(slot.slotId).palette}
                        patternIndex={0}
                        detail="simple"
                      />
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-amber-400 bg-amber-500 text-zinc-950 [transform:rotateY(180deg)] [backface-visibility:hidden]">
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-mono text-[11px] font-bold tabular-nums">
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
            <div className="relative max-w-lg overflow-hidden rounded-2xl border-2 border-amber-400 bg-white/95 px-6 py-5 text-center shadow-[0_0_24px_rgba(245,158,11,0.45)] backdrop-blur-sm dark:bg-zinc-900/95">
              {!prefersReducedMotion ? (
                <span aria-hidden="true" className="lp-shimmer-sweep" />
              ) : null}
              <div className="relative z-10 flex items-center justify-center gap-1.5">
                {winVariation ? (
                  <PokerCardSuitCrest
                    suitIndex={winVariation.suitIndex}
                    crestIndex={winVariation.crestIndex}
                    palette={winVariation.palette}
                    sizePx={18}
                  />
                ) : null}
                <p className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                  Card #{activeCard?.slotNumber ?? "?"} revealed
                </p>
              </div>
              <p className="relative z-10 mt-1 text-2xl font-bold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-zinc-50">
                {winningItem.label}
              </p>
              <p className="relative z-10 mt-2 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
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
