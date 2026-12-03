"use client";

import { Flame } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { HotPotatoSeat } from "./hot-potato.logic";
import type { HotPotatoPhase } from "./useHotPotato";

interface HotPotatoArenaProps {
  seats: HotPotatoSeat[];
  activeSeatIndex: number | null;
  fuseRemaining: number;
  phase: HotPotatoPhase;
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
  prefersReducedMotion,
}: HotPotatoArenaProps) {
  const holder =
    activeSeatIndex !== null ? (seats[activeSeatIndex] ?? null) : null;
  const isPassing = phase === "passing";
  const isBoom = phase === "exploding" || phase === "exploded";
  const shakeIntensity = isPassing ? 1 + (1 - fuseRemaining) * 3.5 : 0;

  return (
    <motion.div
      animate={
        phase === "exploding" && !prefersReducedMotion
          ? { x: [0, -9, 9, -7, 7, -3, 0], y: [0, -4, 4, -2, 2, 0] }
          : { x: 0, y: 0 }
      }
      transition={{ duration: 0.48, ease: "easeInOut" }}
      className="relative mx-auto flex h-[340px] w-full max-w-[520px] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white sm:h-[380px] dark:border-zinc-800 dark:bg-zinc-900"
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

      {seats.map((seat) => {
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

      <div className="relative z-10 flex flex-col items-center justify-center gap-2 text-center">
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
          className="relative flex h-14 w-14 items-center justify-center rounded-full border border-zinc-300 bg-zinc-900 text-amber-400 shadow-sm dark:border-zinc-700 dark:bg-zinc-800"
        >
          <Flame className="h-6 w-6" aria-hidden="true" />
        </motion.div>

        <div className="w-28 space-y-1">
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
          <p className="truncate text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
            {holder
              ? isBoom
                ? `Detonated on ${holder.item.label}`
                : `Holding: ${holder.item.label}`
              : "Ready to light fuse"}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
