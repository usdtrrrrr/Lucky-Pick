// modes/claw-machine/ClawCabinetStage.tsx — Arcade claw cabinet with dense label-less capsule pile and grip reveal
"use client";

import { motion } from "motion/react";
import type { RefObject } from "react";
import type { DensityTier } from "@/types";
import { CHUTE_X_PERCENT, type ClawCapsule } from "./claw-machine.logic";
import type { ClawPhase } from "./useClawMachine";

interface ClawCabinetStageProps {
  cabinetRef: RefObject<HTMLDivElement | null>;
  capsules: ClawCapsule[];
  phase: ClawPhase;
  clawXPercent: number;
  cableDropPx: number;
  prongsOpen: boolean;
  grabbedItemId: string | null;
  winningItemId: string | null;
  densityTier: DensityTier;
  prefersReducedMotion: boolean;
}

export function ClawCabinetStage({
  cabinetRef,
  capsules,
  phase,
  clawXPercent,
  cableDropPx,
  prongsOpen,
  grabbedItemId,
  winningItemId,
  densityTier,
  prefersReducedMotion,
}: ClawCabinetStageProps) {
  const grabbedCapsule =
    capsules.find((capsule) => capsule.item.id === grabbedItemId) ?? null;
  const isWobbling = phase === "wobbling" || phase === "slipped";
  const isDensePile = densityTier !== "comfortable";
  const showGripName =
    Boolean(grabbedCapsule) &&
    (phase === "wobbling" || phase === "carrying" || phase === "won");

  return (
    <div
      ref={cabinetRef}
      className={`relative mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${
        isDensePile ? "h-[330px] sm:h-[360px]" : "h-[280px] sm:h-[300px]"
      }`}
    >
      <div className="absolute inset-x-0 top-4 h-1.5 bg-zinc-200 dark:bg-zinc-800" />

      {showGripName && grabbedCapsule ? (
        <motion.div
          key={`reveal-${grabbedCapsule.item.id}-${phase}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: -6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none absolute top-7 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-emerald-500/50 bg-white/95 px-3 py-1.5 text-center shadow-md backdrop-blur-xs dark:border-emerald-400/50 dark:bg-zinc-950/95"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            {phase === "won" ? "Delivered prize" : "Capsule gripped"}
          </p>
          <p className="max-w-[260px] truncate text-sm font-bold text-zinc-950 sm:text-base dark:text-zinc-50">
            {grabbedCapsule.item.label}
          </p>
        </motion.div>
      ) : null}

      <motion.div
        animate={{ left: `${clawXPercent}%` }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { duration: 0.48, ease: [0.25, 0.85, 0.3, 1] }
        }
        className="absolute top-2 z-20 -translate-x-1/2"
      >
        <div className="mx-auto h-4 w-10 rounded-md border border-zinc-400 bg-zinc-700 dark:border-zinc-500 dark:bg-zinc-600" />

        <motion.div
          animate={{ height: cableDropPx }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.46, ease: [0.16, 1, 0.3, 1] }
          }
          className="mx-auto w-0.5 bg-zinc-400 dark:bg-zinc-500"
        />

        <motion.div
          animate={
            isWobbling && !prefersReducedMotion
              ? { rotate: [-6, 6, -4, 4, 0] }
              : { rotate: 0 }
          }
          transition={{ duration: 0.42, ease: "easeInOut" }}
          className="relative flex flex-col items-center"
        >
          <div className="flex items-start justify-center gap-1">
            <motion.span
              animate={{ rotate: prongsOpen ? 24 : 4 }}
              transition={{ duration: 0.16 }}
              className="block h-5 w-1 origin-top rounded-full bg-zinc-700 dark:bg-zinc-300"
            />
            <motion.span
              animate={{ rotate: prongsOpen ? -24 : -4 }}
              transition={{ duration: 0.16 }}
              className="block h-5 w-1 origin-top rounded-full bg-zinc-700 dark:bg-zinc-300"
            />
          </div>

          {grabbedCapsule && phase !== "won" ? (
            <div
              className="-mt-1 flex items-center justify-center rounded-full border-2 border-white px-1 text-center shadow-sm dark:border-zinc-950"
              style={{
                width: `${Math.max(24, grabbedCapsule.radiusPx * 2)}px`,
                height: `${Math.max(24, grabbedCapsule.radiusPx * 2)}px`,
                backgroundColor: grabbedCapsule.accentHex,
              }}
            >
              {!isDensePile ? (
                <span className="truncate text-[9px] font-semibold text-white">
                  {grabbedCapsule.item.label}
                </span>
              ) : (
                <span className="h-2 w-2 rounded-full bg-white/55" aria-hidden="true" />
              )}
            </div>
          ) : null}
        </motion.div>
      </motion.div>

      <div
        style={{ left: `${CHUTE_X_PERCENT}%` }}
        className="absolute bottom-3 z-10 flex h-20 w-16 -translate-x-1/2 flex-col items-center justify-end rounded-lg border-2 border-dashed border-emerald-600/50 bg-emerald-50/60 p-1.5 dark:border-emerald-400/50 dark:bg-emerald-950/30"
      >
        {phase === "won" && grabbedCapsule ? (
          <motion.div
            initial={prefersReducedMotion ? false : { y: -44, scale: 0.85 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mb-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-sm dark:border-zinc-950"
            style={{ backgroundColor: grabbedCapsule.accentHex }}
          >
            <span className="truncate px-1 text-[9px] font-semibold text-white">
              {isDensePile ? `#${grabbedCapsule.slotIndex + 1}` : grabbedCapsule.item.label}
            </span>
          </motion.div>
        ) : null}
        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
          Chute
        </span>
      </div>

      {capsules.map((capsule) => {
        const isPickedFromFloor =
          grabbedItemId === capsule.item.id ||
          (phase === "won" && winningItemId === capsule.item.id);
        if (isPickedFromFloor) return null;

        const d = capsule.radiusPx * 2;
        return (
          <div
            key={capsule.item.id}
            style={{
              left: `${capsule.xPx}px`,
              bottom: `${capsule.bottomPx}px`,
              width: `${d}px`,
              height: `${d}px`,
              backgroundColor: capsule.accentHex,
            }}
            className="absolute flex -translate-x-1/2 items-center justify-center rounded-full border border-white/90 text-center shadow-xs dark:border-zinc-950"
            title={capsule.item.label}
          >
            {isDensePile ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 left-1.5 h-1.5 w-2.5 -rotate-25 rounded-full bg-white/40"
              />
            ) : (
              <span className="truncate px-1 text-[9px] font-semibold text-white">
                {capsule.item.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
