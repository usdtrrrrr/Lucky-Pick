// modes/coin-dice/Coin3D.tsx — CSS 3D embossed gold coin with edge ridges, laurel crest face art, and shine sweep
"use client";

import { motion } from "motion/react";
import { getSeededArtVariation } from "@/lib/art";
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

const EDGE_SLICES = [-2, 0, 2];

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
    <div className="flex h-44 items-center justify-center [perspective:900px]">
      <motion.div
        animate={{ rotateX, rotateY, rotateZ }}
        transition={{
          duration,
          ease: phase === "tumbling" ? [0.22, 0.72, 0.25, 1] : [0.22, 1, 0.36, 1],
        }}
        className="lp-coin-3d relative h-36 w-36 [transform-style:preserve-3d]"
      >
        {/* Embossed milled gold coin edge slices */}
        {EDGE_SLICES.map((zPx) => (
          <div
            key={`edge-${zPx}`}
            aria-hidden="true"
            style={{ transform: `translateZ(${zPx}px)` }}
            className="pointer-events-none absolute inset-0 rounded-full border-4 border-dashed border-amber-700 bg-amber-600/80"
          />
        ))}

        {[heads, tails].map((face, idx) => {
          if (!face) return null;
          const isWinner = phase === "settled" && winningFaceIndex === face.faceIndex;
          const { palette } = getSeededArtVariation(face.item.id);

          return (
            <div
              key={face.faceName}
              style={{ transform: face.faceTransform }}
              className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-full border-4 px-3 text-center shadow-inner [backface-visibility:hidden] ${
                isWinner
                  ? "border-amber-200 bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 text-amber-950 ring-2 ring-amber-200/80"
                  : idx === 0
                    ? "border-amber-300 bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 text-amber-950"
                    : "border-amber-400 bg-gradient-to-br from-yellow-200 via-amber-300 to-amber-500 text-amber-950"
              }`}
            >
              {/* Shine sweep */}
              {!prefersReducedMotion && (phase === "settled" || phase === "wobbling") ? (
                <span aria-hidden="true" className="lp-shimmer-sweep" />
              ) : null}

              {/* Engraved inner laurel & star crest SVG */}
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="pointer-events-none absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)]"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="43"
                  fill="none"
                  stroke="#78350f"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <polygon
                  points="50,12 53,19 60,19 54.5,23.5 56.5,30 50,26 43.5,30 45.5,23.5 40,19 47,19"
                  fill={palette.primary}
                  fillOpacity="0.55"
                />
              </svg>

              <span className="relative z-10 mt-3 text-[9px] font-black uppercase tracking-widest text-amber-900/80">
                {face.faceName}
              </span>
              <span className="relative z-10 mt-0.5 line-clamp-2 text-sm font-extrabold leading-tight text-amber-950 text-balance">
                {face.item.label}
              </span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
