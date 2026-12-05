// modes/coin-dice/Dice3D.tsx — Rounded ivory 3D die with drama-scaled toss, bounce, and long final wobble
"use client";

import { motion } from "motion/react";
import { getSeededArtVariation } from "@/lib/art";
import type { DieFaceSpec } from "./coin-dice.logic";
import type { CoinDicePhase } from "./coin-dice-pacing";
import type { CoinDicePhaseDurations } from "./useCoinDice";

interface Dice3DProps {
  faces: DieFaceSpec[];
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  phase: CoinDicePhase;
  phaseDurations?: CoinDicePhaseDurations;
  winningFaceIndex: number | null;
  prefersReducedMotion: boolean;
}

const PIP_COORDS: Record<number, ReadonlyArray<[number, number]>> = {
  1: [[14, 14]],
  2: [[8, 8], [20, 20]],
  3: [[7, 7], [14, 14], [21, 21]],
  4: [[8, 8], [20, 8], [8, 20], [20, 20]],
  5: [[7, 7], [21, 7], [14, 14], [7, 21], [21, 21]],
  6: [[8, 6], [20, 6], [8, 14], [20, 14], [8, 22], [20, 22]],
};

export function Dice3D({
  faces,
  rotateX,
  rotateY,
  rotateZ,
  phase,
  phaseDurations = { tossMs: 1800, bouncesMs: 1400, finalWobbleMs: 2200 },
  winningFaceIndex,
  prefersReducedMotion,
}: Dice3DProps) {
  const duration = prefersReducedMotion
    ? 0.01
    : phase === "tumbling"
      ? Math.max(0.25, phaseDurations.tossMs / 1000)
      : phase === "bouncing"
        ? Math.max(0.2, phaseDurations.bouncesMs / 1000)
        : phase === "wobbling"
          ? Math.max(0.25, phaseDurations.finalWobbleMs / 1000)
          : 0.25;

  const wobbleRotateZ =
    phase === "wobbling" && !prefersReducedMotion
      ? [8, -6, 4, -2.2, 0.9, 0]
      : rotateZ;

  return (
    <div className="flex h-44 items-center justify-center [perspective:900px]">
      <motion.div
        animate={{ rotateX, rotateY, rotateZ: wobbleRotateZ }}
        transition={{
          duration,
          ease:
            phase === "tumbling"
              ? [0.22, 0.72, 0.25, 1]
              : phase === "wobbling"
                ? [0.08, 0.85, 0.2, 1]
                : [0.22, 1, 0.36, 1],
        }}
        className="lp-die-3d relative h-[136px] w-[136px] [transform-style:preserve-3d]"
      >
        {faces.map((face) => {
          const isWinner = phase === "settled" && winningFaceIndex === face.faceIndex;
          const pipNum = (face.faceIndex % 6) + 1;
          const pips = PIP_COORDS[pipNum] ?? PIP_COORDS[1];
          const { palette } = getSeededArtVariation(face.item.id);

          return (
            <div
              key={face.faceName}
              style={{ transform: face.faceTransform }}
              className={`absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-2xl border-2 p-2.5 text-center shadow-inner [backface-visibility:hidden] ${
                isWinner
                  ? "border-amber-400 bg-gradient-to-br from-amber-50 via-white to-amber-100 text-zinc-950 ring-2 ring-amber-300/60"
                  : "border-zinc-300 bg-gradient-to-br from-stone-50 via-white to-stone-200 text-zinc-900"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
                  <rect
                    x="1"
                    y="1"
                    width="26"
                    height="26"
                    rx="6"
                    fill={palette.highlight}
                    fillOpacity="0.45"
                    stroke={palette.primary}
                    strokeWidth="1"
                  />
                  {pips.map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="2.3" fill="#18181b" />
                  ))}
                </svg>
                <span className="font-mono text-[10px] font-bold text-zinc-500">
                  #{pipNum}
                </span>
              </div>

              <span className="line-clamp-3 text-xs font-bold leading-snug text-zinc-950 text-balance">
                {face.item.label}
              </span>

              <span
                aria-hidden="true"
                style={{ backgroundColor: palette.primary }}
                className="h-1 w-10 rounded-full opacity-75"
              />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
