// modes/hot-potato/HotPotatoArena.tsx — Concentric ring arena for Hot Potato across comfortable, compact, and dense tiers
"use client";

import { Flame } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import type { DensityTier } from "@/types";
import type { HotPotatoSeat } from "./hot-potato.logic";
import { computeHotPotatoRingLayout } from "./hot-potato-layout";
import type { HotPotatoPhase } from "./useHotPotato";

interface HotPotatoArenaProps {
  seats: HotPotatoSeat[];
  activeSeatIndex: number | null;
  fuseRemaining: number;
  phase: HotPotatoPhase;
  densityTier: DensityTier;
  prefersReducedMotion: boolean;
}

const SMOKE_PUFFS = [
  { id: "p1", dx: -24, dy: -36, delay: 0 },
  { id: "p2", dx: 22, dy: -42, delay: 0.08 },
  { id: "p3", dx: -6, dy: -52, delay: 0.14 },
];

export function HotPotatoArena({
  seats,
  activeSeatIndex,
  fuseRemaining,
  phase,
  densityTier,
  prefersReducedMotion,
}: HotPotatoArenaProps) {
  const { ref: arenaRef, width, height } = useElementSize<HTMLDivElement>(520, 360);
  const stageW = width > 0 ? width : 520;
  const stageH = height > 0 ? height : 360;
  const isBubbleMode = densityTier !== "comfortable";

  const ringLayout = useMemo(
    () => computeHotPotatoRingLayout(seats.length, stageW, stageH),
    [seats.length, stageH, stageW]
  );

  const holder =
    activeSeatIndex !== null ? (seats[activeSeatIndex] ?? null) : null;
  const isPassing = phase === "passing";
  const isBoom = phase === "exploding" || phase === "exploded";
  const shakeIntensity = isPassing ? 1 + (1 - fuseRemaining) * 3.5 : 0;

  return (
    <motion.div
      ref={arenaRef}
      animate={
        phase === "exploding" && !prefersReducedMotion
          ? { x: [0, -9, 9, -7, 7, -3, 0], y: [0, -4, 4, -2, 2, 0] }
          : { x: 0, y: 0 }
      }
      transition={{ duration: 0.48, ease: "easeInOut" }}
      className="relative mx-auto flex h-full min-h-[290px] w-full max-w-[560px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
    >
      <AnimatePresence>
        {phase === "exploding" && !prefersReducedMotion ? (
          <motion.div
            key="explosion-flash"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="pointer-events-none absolute inset-0 z-30 bg-amber-300/75 dark:bg-amber-400/45"
          />
        ) : null}
      </AnimatePresence>

      {isBubbleMode
        ? ringLayout.placements.map((pos) => {
            const seat = seats[pos.seatIndex];
            if (!seat) return null;
            const isHolding = activeSeatIndex === seat.seatIndex;
            const isVictim = isBoom && isHolding;
            const d = pos.radius * 2;
            const fontSize = pos.radius >= 12 ? "text-[11px]" : "text-[9px]";

            return (
              <div
                key={seat.item.id}
                title={`#${seat.seatIndex + 1} · ${seat.item.label}`}
                style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                  isHolding ? "z-20" : "z-10"
                }`}
              >
                <div
                  style={{ width: `${d}px`, height: `${d}px` }}
                  className={`flex items-center justify-center rounded-full border font-mono font-semibold tabular-nums transition-transform duration-100 ${fontSize} ${
                    isVictim
                      ? "scale-135 border-rose-600 bg-rose-600 text-white shadow-md ring-4 ring-rose-400/40 dark:border-rose-300 dark:bg-rose-500"
                      : isHolding
                        ? "scale-135 border-amber-500 bg-amber-400 text-zinc-950 shadow-md ring-4 ring-amber-400/40 dark:border-amber-300 dark:bg-amber-400"
                        : "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  }`}
                >
                  {seat.seatIndex + 1}
                </div>
              </div>
            );
          })
        : seats.map((seat) => {
            const rad = (seat.angleDeg * Math.PI) / 180;
            const rx = seats.length > 10 ? 41 : 38;
            const ry = seats.length > 10 ? 40 : 37;
            const leftPct = 50 + rx * Math.cos(rad);
            const topPct = 50 + ry * Math.sin(rad);
            const isHolding = activeSeatIndex === seat.seatIndex;
            const isVictim = isBoom && isHolding;

            return (
              <div
                key={seat.item.id}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className={`flex max-w-[104px] flex-col items-center rounded-lg border px-2 py-1 text-center transition-all duration-100 ${
                    isVictim
                      ? "scale-105 border-rose-600 bg-rose-50 text-rose-950 shadow-sm dark:border-rose-400 dark:bg-rose-950/60 dark:text-rose-50"
                      : isHolding
                        ? "scale-105 border-amber-500 bg-amber-50 text-zinc-950 shadow-sm dark:border-amber-400 dark:bg-amber-950/50 dark:text-zinc-50"
                        : "border-zinc-200 bg-zinc-50/90 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/80 dark:text-zinc-300"
                  }`}
                >
                  <span className="max-w-[88px] truncate text-[11px] font-semibold">
                    {seat.item.label}
                  </span>
                  {isHolding ? (
                    <span className="text-[9px] font-medium text-amber-700 dark:text-amber-300">
                      {isBoom ? "Boom!" : "Holding"}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}

      <div
        className="relative z-10 flex flex-col items-center justify-center gap-1.5 px-3 text-center"
        style={{
          maxWidth: isBubbleMode
            ? `${Math.max(120, Math.round(ringLayout.centerClearRadius * 1.75))}px`
            : "180px",
        }}
      >
        {isBoom && !prefersReducedMotion
          ? SMOKE_PUFFS.map((puff) => (
              <motion.span
                key={puff.id}
                initial={{ opacity: 0.75, scale: 0.4, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 2.2, x: puff.dx, y: puff.dy }}
                transition={{ duration: 0.7, delay: puff.delay, ease: "easeOut" }}
                className="pointer-events-none absolute h-8 w-8 rounded-full bg-zinc-400/50 dark:bg-zinc-500/40"
              />
            ))
          : null}

        <motion.div
          animate={
            isPassing && !prefersReducedMotion
              ? {
                  x: [-shakeIntensity, shakeIntensity, -shakeIntensity, 0],
                  rotate: [-4, 4, -3, 0],
                }
              : { x: 0, rotate: 0 }
          }
          transition={
            isPassing && !prefersReducedMotion
              ? { duration: 0.18, repeat: Infinity }
              : { duration: 0.15 }
          }
          className={`relative flex items-center justify-center rounded-full border shadow-sm ${
            isBoom
              ? "h-11 w-11 border-rose-500 bg-rose-600 text-white dark:border-rose-400 dark:bg-rose-500"
              : "h-11 w-11 border-zinc-300 bg-zinc-900 text-amber-400 dark:border-zinc-700 dark:bg-zinc-800"
          }`}
        >
          <Flame className="h-5 w-5" aria-hidden="true" />
        </motion.div>

        <div className="w-24 space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className={`h-full transition-all duration-100 ${
                fuseRemaining < 0.35
                  ? "bg-rose-600 dark:bg-rose-400"
                  : "bg-amber-500 dark:bg-amber-400"
              }`}
              style={{ width: `${Math.round(fuseRemaining * 100)}%` }}
            />
          </div>
        </div>

        {holder ? (
          <div className="w-full space-y-0.5">
            {isBubbleMode ? (
              <p className="font-mono text-[10px] font-medium text-amber-700 dark:text-amber-400">
                #{holder.seatIndex + 1} · {isBoom ? "BOOM" : "HOLDING"}
              </p>
            ) : null}
            <p
              className={`w-full truncate font-bold tracking-tight ${
                isBubbleMode
                  ? isBoom
                    ? "text-lg text-rose-700 sm:text-xl dark:text-rose-400"
                    : "text-base text-zinc-950 sm:text-lg dark:text-zinc-50"
                  : "text-xs font-medium text-zinc-700 dark:text-zinc-200"
              }`}
            >
              {holder.item.label}
            </p>
          </div>
        ) : (
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Ready to light fuse
          </p>
        )}
      </div>
    </motion.div>
  );
}
