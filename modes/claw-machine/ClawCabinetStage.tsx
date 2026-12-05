// modes/claw-machine/ClawCabinetStage.tsx — Arcade claw cabinet with marquee bulbs, glass case, control deck, and plush toys
"use client";

import { motion } from "motion/react";
import type { RefObject } from "react";
import { getArtDetailLevel } from "@/lib/art";
import type { DensityTier } from "@/types";
import { CHUTE_X_PERCENT, type ClawCapsule } from "./claw-machine.logic";
import { ClawArmArt } from "./ClawArmArt";
import { ClawPlushToy } from "./ClawPlushToy";
import type { ClawPhase } from "./useClawMachine";

interface ClawCabinetStageProps {
  cabinetRef: RefObject<HTMLDivElement | null>;
  capsules: ClawCapsule[];
  phase: ClawPhase;
  clawXPercent: number;
  cableDropPx: number;
  moveDurationSec: number;
  prongsOpen: boolean;
  grabbedItemId: string | null;
  winningItemId: string | null;
  densityTier: DensityTier;
  prefersReducedMotion: boolean;
}

const MARQUEE_BULBS = [0, 1, 2, 3, 4, 5, 6, 7];

export function ClawCabinetStage({
  cabinetRef,
  capsules,
  phase,
  clawXPercent,
  cableDropPx,
  moveDurationSec,
  prongsOpen,
  grabbedItemId,
  winningItemId,
  densityTier,
  prefersReducedMotion,
}: ClawCabinetStageProps) {
  const detail = getArtDetailLevel(densityTier);
  const grabbedCapsule =
    capsules.find((capsule) => capsule.item.id === grabbedItemId) ?? null;
  const isWobbling = phase === "wobbling" || phase === "slipped";
  const showGripBanner =
    Boolean(grabbedCapsule) &&
    (phase === "gripping" ||
      phase === "lifting" ||
      phase === "wobbling" ||
      phase === "carrying" ||
      phase === "releasing" ||
      phase === "reveal-beat" ||
      phase === "won");
  const isDroppedIntoChute =
    phase === "releasing" || phase === "reveal-beat" || phase === "won";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-4 border-rose-700 bg-rose-600 shadow-lg dark:border-rose-500 dark:bg-rose-800">
      {/* Illuminated Arcade Marquee */}
      <div className="flex items-center justify-between gap-2 border-b-4 border-rose-800 bg-gradient-to-r from-rose-700 via-amber-500 to-rose-700 px-3 py-1.5 dark:border-rose-950">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {MARQUEE_BULBS.slice(0, 4).map((b) => (
            <span
              key={`l-${b}`}
              style={{ animationDelay: `${b * 0.16}s` }}
              className="lp-bulb h-2 w-2 rounded-full bg-amber-200 shadow-xs"
            />
          ))}
        </div>
        <span className="rounded bg-zinc-950/90 px-3 py-0.5 font-mono text-xs font-extrabold tracking-widest text-amber-300 shadow-inner">
          LUCKY CLAW
        </span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {MARQUEE_BULBS.slice(4).map((b) => (
            <span
              key={`r-${b}`}
              style={{ animationDelay: `${b * 0.16}s` }}
              className="lp-bulb h-2 w-2 rounded-full bg-amber-200 shadow-xs"
            />
          ))}
        </div>
      </div>

      {/* Glass Cabinet Interior */}
      <div
        ref={cabinetRef}
        className={`relative w-full overflow-hidden bg-gradient-to-b from-sky-50 via-white to-sky-100/75 dark:from-zinc-900 dark:via-zinc-950 dark:to-sky-950/35 ${
          detail === "simple" ? "h-[310px] sm:h-[340px]" : "h-[260px] sm:h-[285px]"
        }`}
      >
        {/* Overhead gantry rail */}
        <div className="absolute inset-x-0 top-3 h-1.5 bg-gradient-to-b from-zinc-300 to-zinc-500 dark:from-zinc-600 dark:to-zinc-800" />

        {/* Diagonal glass reflection streaks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-8 z-30 h-[140%] w-16 rotate-18 bg-gradient-to-r from-transparent via-white/35 to-transparent dark:via-white/10"
        />

        {showGripBanner && grabbedCapsule ? (
          <motion.div
            key={`reveal-${grabbedCapsule.item.id}-${phase}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute top-6 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-emerald-500/60 bg-white/95 px-3 py-1 text-center shadow-md dark:border-emerald-400/50 dark:bg-zinc-950/95"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {phase === "won"
                ? "Delivered prize"
                : isDroppedIntoChute
                  ? "Dropping into chute"
                  : "Gripping prize"}
            </p>
            <p className="max-w-[240px] truncate text-sm font-bold text-zinc-950 dark:text-zinc-50">
              {grabbedCapsule.item.label}
            </p>
          </motion.div>
        ) : null}

        <ClawArmArt
          clawXPercent={clawXPercent}
          cableDropPx={cableDropPx}
          moveDurationSec={moveDurationSec}
          prongsOpen={prongsOpen}
          isWobbling={isWobbling}
          prefersReducedMotion={prefersReducedMotion}
        >
          {grabbedCapsule && !isDroppedIntoChute ? (
            <ClawPlushToy
              seedId={grabbedCapsule.item.id}
              label={grabbedCapsule.item.label}
              detail={detail}
              sizePx={Math.max(30, grabbedCapsule.radiusPx * 2)}
            />
          ) : null}
        </ClawArmArt>

        {/* Prize chute with swinging flap & light */}
        <div
          style={{ left: `${CHUTE_X_PERCENT}%` }}
          className="absolute bottom-2 z-10 flex h-24 w-16 -translate-x-1/2 flex-col items-center justify-end overflow-hidden rounded-lg border-2 border-zinc-400 bg-zinc-900/90 p-1.5 shadow-inner dark:border-zinc-700"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-2 h-5 rounded-b-full bg-amber-300/35 blur-xs"
          />
          <motion.div
            aria-hidden="true"
            animate={{ rotateX: isDroppedIntoChute ? -52 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-x-1 top-1 h-4 origin-top rounded-sm border border-zinc-500 bg-zinc-700/90"
          />
          {isDroppedIntoChute && grabbedCapsule ? (
            <motion.div
              initial={prefersReducedMotion ? false : { y: -40, scale: 0.85 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 mb-0.5"
            >
              <ClawPlushToy
                seedId={grabbedCapsule.item.id}
                label={grabbedCapsule.item.label}
                detail="full"
                sizePx={36}
              />
            </motion.div>
          ) : null}
          <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-amber-300">
            Prize
          </span>
        </div>

        {/* Plush toys in pit */}
        {capsules.map((capsule) => {
          const isPickedFromFloor =
            grabbedItemId === capsule.item.id ||
            (isDroppedIntoChute && winningItemId === capsule.item.id);
          if (isPickedFromFloor) return null;

          const sizePx = Math.max(20, capsule.radiusPx * 2);
          return (
            <div
              key={capsule.item.id}
              style={{ left: `${capsule.xPx}px`, bottom: `${capsule.bottomPx}px` }}
              className="absolute -translate-x-1/2"
              title={capsule.item.label}
            >
              <ClawPlushToy
                seedId={capsule.item.id}
                label={capsule.item.label}
                detail={detail}
                sizePx={sizePx}
              />
            </div>
          );
        })}
      </div>

      {/* Arcade Control Panel: Joystick, Big Red Button, Coin Slot */}
      <div className="flex items-center justify-between border-t-4 border-rose-800 bg-gradient-to-b from-zinc-800 to-zinc-950 px-5 py-2 text-zinc-200 dark:border-rose-950">
        <div className="flex items-center gap-4">
          {/* Joystick */}
          <div className="flex flex-col items-center" aria-hidden="true">
            <span className="h-3.5 w-3.5 rounded-full bg-rose-500 shadow-xs ring-1 ring-rose-300" />
            <span className="h-2.5 w-1 bg-zinc-400" />
            <span className="h-1.5 w-5 rounded-full bg-zinc-600" />
          </div>
          {/* Big Red Grab Button */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-zinc-500 bg-rose-600 shadow-inner">
              <span className="h-2 w-2 rounded-full bg-rose-300/75" />
            </span>
          </div>
        </div>

        <span className="font-mono text-[10px] font-semibold tracking-wider text-amber-300">
          INSERT TOKEN
        </span>

        {/* Coin Slot */}
        <div className="flex items-center gap-2" aria-hidden="true">
          <div className="flex h-6 w-5 flex-col items-center justify-center rounded border border-zinc-500 bg-zinc-700">
            <span className="h-3.5 w-0.5 rounded-full bg-zinc-950" />
          </div>
          <span className="font-mono text-[9px] text-zinc-400">25¢</span>
        </div>
      </div>
    </div>
  );
}
