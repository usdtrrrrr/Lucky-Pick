// modes/hot-potato/HotPotatoArena.tsx — Cartoon bomb arena with seeded avatars, sweat drops, pulsing vignette, and concentric dense layout
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import type { DensityTier } from "@/types";
import type { HotPotatoSeat } from "./hot-potato.logic";
import { computeHotPotatoRingLayout } from "./hot-potato-layout";
import { HotPotatoAvatar } from "./HotPotatoAvatar";
import { HotPotatoBombArt } from "./HotPotatoBombArt";
import type { HotPotatoPhase } from "./useHotPotato";

interface HotPotatoArenaProps {
  seats: HotPotatoSeat[];
  activeSeatIndex: number | null;
  fuseRemaining: number;
  phase: HotPotatoPhase;
  densityTier: DensityTier;
  prefersReducedMotion: boolean;
}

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
  const showRedVignette = isPassing && fuseRemaining < 0.42;

  return (
    <motion.div
      ref={arenaRef}
      animate={
        phase === "exploding" && !prefersReducedMotion
          ? { x: [0, -9, 9, -7, 7, -3, 0], y: [0, -4, 4, -2, 2, 0] }
          : { x: 0, y: 0 }
      }
      transition={{ duration: 0.48, ease: "easeInOut" }}
      className={`relative mx-auto flex h-full min-h-[290px] w-full max-w-[560px] flex-1 items-center justify-center overflow-hidden rounded-xl border bg-white transition-shadow duration-200 dark:bg-zinc-900 ${
        showRedVignette
          ? "border-rose-500 shadow-[inset_0_0_48px_rgba(225,29,72,0.42)]"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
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
            const d = Math.max(20, Math.round(pos.radius * 2));

            return (
              <motion.div
                key={seat.item.id}
                title={`#${seat.seatIndex + 1} · ${seat.item.label}`}
                style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
                animate={
                  isHolding && !prefersReducedMotion
                    ? { x: [-1.8, 1.8, -1.5, 0], scale: 1.28 }
                    : { x: 0, scale: 1 }
                }
                transition={
                  isHolding && !prefersReducedMotion
                    ? { duration: 0.18, repeat: Infinity }
                    : { duration: 0.12 }
                }
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  isVictim
                    ? "z-20 ring-2 ring-rose-500"
                    : isHolding
                      ? "z-20 ring-2 ring-amber-400"
                      : "z-10"
                }`}
              >
                <HotPotatoAvatar
                  seedId={seat.item.id}
                  seatNumber={seat.seatIndex + 1}
                  detail="simple"
                  sizePx={d}
                  isHolding={isHolding}
                  isVictim={isVictim}
                />
              </motion.div>
            );
          })
        : seats.map((seat) => {
            const rad = (seat.angleDeg * Math.PI) / 180;
            const rx = seats.length > 10 ? 40 : 37;
            const ry = seats.length > 10 ? 39 : 36;
            const leftPct = 50 + rx * Math.cos(rad);
            const topPct = 50 + ry * Math.sin(rad);
            const isHolding = activeSeatIndex === seat.seatIndex;
            const isVictim = isBoom && isHolding;

            return (
              <motion.div
                key={seat.item.id}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                animate={
                  isHolding && !prefersReducedMotion
                    ? { x: [-2.2, 2.2, -1.8, 0], scale: 1.08 }
                    : { x: 0, scale: 1 }
                }
                transition={
                  isHolding && !prefersReducedMotion
                    ? { duration: 0.16, repeat: Infinity }
                    : { duration: 0.12 }
                }
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg p-0.5 ${
                  isVictim
                    ? "z-20 bg-rose-50 ring-2 ring-rose-500 dark:bg-rose-950/60"
                    : isHolding
                      ? "z-20 bg-amber-50 ring-2 ring-amber-400 dark:bg-amber-950/50"
                      : "z-10"
                }`}
              >
                <HotPotatoAvatar
                  seedId={seat.item.id}
                  seatNumber={seat.seatIndex + 1}
                  label={seat.item.label}
                  detail="full"
                  sizePx={36}
                  isHolding={isHolding}
                  isVictim={isVictim}
                />
              </motion.div>
            );
          })}

      <div
        className="relative z-10 flex flex-col items-center justify-center gap-1 px-3 text-center"
        style={{
          maxWidth: isBubbleMode
            ? `${Math.max(120, Math.round(ringLayout.centerClearRadius * 1.75))}px`
            : "180px",
        }}
      >
        <HotPotatoBombArt
          fuseRemaining={fuseRemaining}
          isPassing={isPassing}
          isBoom={isBoom}
          prefersReducedMotion={prefersReducedMotion}
        />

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
