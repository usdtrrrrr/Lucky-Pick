"use client";

import { motion } from "motion/react";
import type { DieFaceSpec } from "./coin-dice.logic";
import type { CoinDicePhase } from "./useCoinDice";

interface Dice3DProps {
  faces: DieFaceSpec[];
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  phase: CoinDicePhase;
  winningFaceIndex: number | null;
  prefersReducedMotion: boolean;
}

export function Dice3D({
  faces,
  rotateX,
  rotateY,
  rotateZ,
  phase,
  winningFaceIndex,
  prefersReducedMotion,
}: Dice3DProps) {
  const duration =
    prefersReducedMotion ? 0.01 : phase === "tumbling" ? 1.22 : 0.65;

  return (
    <div className="flex h-52 items-center justify-center [perspective:900px]">
      <motion.div
        animate={{ rotateX, rotateY, rotateZ }}
        transition={{
          duration,
          ease: phase === "tumbling" ? [0.22, 0.72, 0.25, 1] : [0.22, 1, 0.36, 1],
        }}
        className="relative h-[136px] w-[136px] [transform-style:preserve-3d]"
      >
        {faces.map((face) => {
          const isWinner = phase === "settled" && winningFaceIndex === face.faceIndex;

          return (
            <div
              key={face.faceName}
              style={{ transform: face.faceTransform }}
              className={`absolute inset-0 flex flex-col items-center justify-center rounded-xl border-2 px-2.5 text-center shadow-xs [backface-visibility:hidden] ${
                isWinner
                  ? "border-emerald-600 bg-emerald-50 text-zinc-950 dark:border-emerald-400 dark:bg-emerald-950/65 dark:text-zinc-50"
                  : "border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              }`}
            >
              <span className="font-mono text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                #{face.faceIndex + 1}
              </span>
              <span className="mt-1 line-clamp-3 text-xs font-semibold leading-snug text-balance">
                {face.item.label}
              </span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
