// modes/flip-card/FlipCardComfortableStage.tsx — Comfortable-density flip-card grid with showcase, shuffle, and clamped in-place winner popout
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { PickFlowStage } from "@/lib/pick/pick-stage-machine";
import { computeClampedPopoutRect } from "@/lib/pick/popout-rect";
import type { ShufflePlan } from "@/lib/pick/shuffle-plan";
import type { FlipCardSlot } from "./flip-card.logic";
import type { FlipCardPhase } from "./flip-card-pacing";
import { FlipCardTile } from "./FlipCardTile";

interface FlipCardComfortableStageProps {
  cards: FlipCardSlot[];
  round: number;
  stage: PickFlowStage;
  phase: FlipCardPhase;
  activeSlotId: string | null;
  probabilitiesByItemId: Record<string, number>;
  liftDurationMs: number;
  turnDurationMs: number;
  isBusy: boolean;
  isRecording: boolean;
  prefersReducedMotion: boolean;
  shufflePlan?: ShufflePlan | null;
  onGridColumnsChange: (columns: number) => void;
  onSelect: (slotId: string) => void;
}

export function FlipCardComfortableStage({
  cards,
  round,
  stage,
  phase,
  activeSlotId,
  probabilitiesByItemId,
  liftDurationMs,
  turnDurationMs,
  isBusy,
  isRecording,
  prefersReducedMotion,
  shufflePlan,
  onGridColumnsChange,
  onSelect,
}: FlipCardComfortableStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const tileElMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [popoutTransform, setPopoutTransform] = useState<{
    slotId: string;
    x: number;
    y: number;
    scale: number;
  } | null>(null);

  const registerTileEl = useCallback((slotId: string, el: HTMLButtonElement | null) => {
    if (el) tileElMapRef.current.set(slotId, el);
    else tileElMapRef.current.delete(slotId);
  }, []);

  useLayoutEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;
    const syncCols = () => {
      const w = gridEl.clientWidth || window.innerWidth;
      onGridColumnsChange(w >= 640 ? 4 : w >= 420 ? 3 : 2);
    };
    syncCols();
    const observer = new ResizeObserver(syncCols);
    observer.observe(gridEl);
    return () => observer.disconnect();
  }, [onGridColumnsChange]);

  useLayoutEffect(() => {
    if (stage !== "revealed" || phase !== "revealed" || !activeSlotId) return;
    const rafId = window.requestAnimationFrame(() => {
      const stageEl = stageRef.current;
      const tileEl = tileElMapRef.current.get(activeSlotId);
      if (!stageEl || !tileEl) return;
      const stageBox = stageEl.getBoundingClientRect();
      const tileBox = tileEl.getBoundingClientRect();
      const popout = computeClampedPopoutRect(
        {
          x: tileBox.left - stageBox.left,
          y: tileBox.top - stageBox.top,
          width: tileBox.width,
          height: tileBox.height,
        },
        { width: stageBox.width, height: stageBox.height },
        { scale: 1.24, minWidth: tileBox.width, minHeight: tileBox.height, padding: 12 }
      );
      setPopoutTransform({
        slotId: activeSlotId,
        x: popout.offsetX,
        y: popout.offsetY,
        scale: popout.scaleX,
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeSlotId, phase, round, stage]);

  const activePopoutTransform =
    stage === "revealed" && phase === "revealed" && popoutTransform?.slotId === activeSlotId
      ? popoutTransform
      : null;

  const statusLabel =
    stage === "showcase"
      ? "All cards face up in showcase mode. Tap 'Shuffle deck' to begin."
      : stage === "flipDown"
        ? "Flipping cards face down..."
        : stage === "shuffle"
          ? "Riffle shuffling cards..."
          : phase === "lifting"
            ? "Slow lift..."
            : phase === "edge-pause"
              ? "Balanced on edge..."
              : phase === "turning"
                ? "Turning card..."
                : phase === "beat"
                  ? "Holding beat..."
                  : "Tap any face-down card to draw proportionally by weight.";

  return (
    <div ref={stageRef} className="relative flex flex-col gap-6 bg-transparent px-5 py-7">
      <motion.div
        ref={gridRef}
        key={`deck-round-${round}`}
        initial={
          prefersReducedMotion
            ? false
            : round > 0
              ? { opacity: 0.7, scale: 0.94, x: -8 }
              : { opacity: 0, y: 8 }
        }
        animate={
          round > 0 && !prefersReducedMotion
            ? { opacity: 1, scale: 1, x: [0, 8, -4, 0] }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4"
      >
        {cards.map((slot) => {
          const revealedOdds = slot.revealedItem
            ? (probabilitiesByItemId[slot.revealedItem.id] ?? 0) * 100
            : null;
          const isActive = activeSlotId === slot.slotId;
          const isWinnerRevealed = stage === "revealed" && isActive && phase === "revealed";
          const isDimmed = stage === "revealed" && phase !== "ready" && !isActive;
          const shuffleKeyframes = shufflePlan?.plansBySlotId[slot.slotId]?.keyframes;

          return (
            <FlipCardTile
              key={slot.slotId}
              slot={slot}
              stage={stage}
              totalSlots={cards.length}
              oddsPercent={revealedOdds}
              phase={phase}
              isActive={isActive}
              isWinnerRevealed={isWinnerRevealed}
              popoutTransform={isWinnerRevealed ? activePopoutTransform : null}
              liftDurationMs={liftDurationMs}
              turnDurationMs={turnDurationMs}
              disabled={stage !== "ready" || isRecording}
              isDimmed={isDimmed}
              prefersReducedMotion={prefersReducedMotion}
              shuffleKeyframes={shuffleKeyframes}
              onRegisterTileEl={registerTileEl}
              onSelect={onSelect}
            />
          );
        })}
      </motion.div>

      <div className="min-h-[36px] text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={`flip-status-${stage}-${phase}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className={`text-xs ${
              isBusy || stage === "flipDown" || stage === "shuffle"
                ? "font-medium text-emerald-700 dark:text-emerald-400"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {statusLabel}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
