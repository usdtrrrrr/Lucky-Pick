"use client";

import { motion } from "motion/react";
import type { DieFaceSpec } from "./coin-dice.logic";
import type { CoinDicePhase } from "./useCoinDice";

interface Coin3DProps {
  faces: DieFaceSpec[];
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  phase: CoinDicePhase;
  winningFaceIndex: number | null;
  prefersReducedMotion: boolean;
}

export function Coin3D({
  faces,
  rotateX,
  rotateY,
  rotateZ,
  phase,
  winningFaceIndex,
  prefersReducedMotion,
}: Coin3DProps) {
  const heads = faces[0];
  const tails = faces[1];
  const duration =
    prefersReducedMotion ? 0.01 : phase === "tumbling" ? 1.22 : 0.65;

  return (
    <div className="flex h-48 items-center justify-center [perspective:900px]">
      <motion.div
        animate={{ rotateX, rotateY, rotateZ }}
        transition={{
          duration,
          ease: phase === "tumbling" ? [0.22, 0.72, 0.25, 1] : [0.22, 1, 0.36, 1],
        }}
        className="relative h-36 w-36 [transform-style:preserve-3d]"
      >
        {[heads, tails].map((face, idx) => {
          if (!face) return null;
          const isWinner = phase === "settled" && winningFaceIndex === face.faceIndex;

          return (
            <div
              key={face.faceName}
              style={{ transform: face.faceTransform }}
              className={`absolute inset-0 flex flex-col items-center justify-center rounded-full border-4 px-3 text-center shadow-sm [backface-visibility:hidden] ${
                isWinner
                  ? "border-emerald-600 bg-emerald-50 text-zinc-950 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-zinc-50"
                  : idx === 0
                    ? "border-amber-500 bg-amber-50 text-zinc-950 dark:border-amber-400 dark:bg-zinc-900 dark:text-zinc-50"
                    : "border-zinc-400 bg-white text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {face.faceName}
              </span>
              <span className="mt-1 line-clamp-2 text-sm font-semibold leading-tight text-balance">
                {face.item.label}
              </span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
