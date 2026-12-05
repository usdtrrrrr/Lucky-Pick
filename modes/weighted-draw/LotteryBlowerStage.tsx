// modes/weighted-draw/LotteryBlowerStage.tsx — Clear lottery drum with air jets, slow-crawl extraction tube, and winner presenter
"use client";

import { motion } from "motion/react";
import type { ArtDetailLevel, ModePickResult, PoolItem } from "@/types";
import { LotteryBallArt } from "./LotteryBallArt";
import { LotteryWinnerPresenter } from "./LotteryWinnerPresenter";
import type { WeightedDrawPhase } from "./weighted-draw-pacing";

interface LotteryBlowerStageProps {
  items: PoolItem[];
  phase?: WeightedDrawPhase;
  isRolling?: boolean;
  tubeRiseMs?: number;
  nameplateFlipMs?: number;
  previewLabel: string | null;
  lastResult: ModePickResult | null;
  detail: ArtDetailLevel;
  prefersReducedMotion: boolean;
}

const DRUM_BALL_COORDS = [
  { x: 26, y: 66 },
  { x: 46, y: 74 },
  { x: 64, y: 68 },
  { x: 78, y: 58 },
  { x: 34, y: 50 },
  { x: 54, y: 46 },
  { x: 70, y: 42 },
  { x: 20, y: 52 },
  { x: 44, y: 30 },
  { x: 62, y: 26 },
  { x: 28, y: 34 },
  { x: 76, y: 70 },
];

export function LotteryBlowerStage({
  items,
  phase = "ready",
  isRolling = false,
  tubeRiseMs = 3500,
  nameplateFlipMs = 800,
  previewLabel,
  lastResult,
  detail,
  prefersReducedMotion,
}: LotteryBlowerStageProps) {
  const sampleBalls = items.slice(0, DRUM_BALL_COORDS.length);
  const selectedItems = lastResult?.selectedItems ?? [];
  const isMultiDraw =
    (phase === "nameplate-flip" || phase === "complete" || !isRolling) &&
    selectedItems.length > 1;
  const activeRolling =
    isRolling ||
    phase === "tumble" ||
    phase === "tube-rise" ||
    phase === "pre-flip-beat";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4">
      <div className="flex w-full flex-col items-center justify-center gap-5 sm:flex-row sm:items-end">
        <div className="relative flex flex-col items-center">
          <div className="relative z-0 -mb-2 flex h-24 w-11 items-end justify-center overflow-hidden rounded-t-full border-2 border-b-0 border-sky-300/70 bg-gradient-to-r from-sky-100/40 via-white/60 to-sky-100/40 dark:border-sky-400/40 dark:from-sky-950/30 dark:via-zinc-900/50 dark:to-sky-950/30">
            {phase === "tube-rise" && !prefersReducedMotion ? (
              <motion.span
                aria-hidden="true"
                initial={{ y: 12, scale: 0.85 }}
                animate={{ y: -68, scale: 1.05 }}
                transition={{
                  duration: Math.max(0.3, tubeRiseMs / 1000),
                  ease: [0.08, 0.85, 0.2, 1],
                }}
                className="h-5 w-5 rounded-full border border-amber-200 bg-gradient-to-br from-amber-300 to-amber-500 shadow-sm"
              />
            ) : phase === "pre-flip-beat" && !prefersReducedMotion ? (
              <span
                aria-hidden="true"
                className="mb-[68px] h-5 w-5 rounded-full border border-amber-200 bg-gradient-to-br from-amber-300 to-amber-500 shadow-md"
              />
            ) : phase === "tumble" && !prefersReducedMotion ? (
              <motion.span
                aria-hidden="true"
                animate={{ y: [18, -32] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: "easeIn" }}
                className="h-3.5 w-3.5 rounded-full bg-amber-400/80 shadow-xs"
              />
            ) : null}
          </div>

          <div className="relative h-44 w-44 overflow-hidden rounded-full border-4 border-zinc-400/80 bg-gradient-to-br from-sky-50/90 via-white/80 to-sky-100/90 shadow-inner dark:border-zinc-600 dark:from-zinc-900/90 dark:via-zinc-950/90 dark:to-sky-950/50">
            <svg
              viewBox="0 0 160 160"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d="M66 155 Q58 110 72 64"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity={activeRolling ? 0.55 : 0.22}
                strokeWidth="2.5"
                strokeDasharray="5 5"
              />
              <path
                d="M94 155 Q104 106 86 58"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity={activeRolling ? 0.55 : 0.22}
                strokeWidth="2.5"
                strokeDasharray="5 5"
              />
              <path
                d="M28 54 A58 58 0 0 1 84 18"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.65"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>

            {sampleBalls.map((item, idx) => {
              const coord = DRUM_BALL_COORDS[idx];
              const driftY = idx % 2 === 0 ? -18 : -12;
              const driftX = idx % 3 === 0 ? 10 : -10;
              return (
                <motion.div
                  key={item.id}
                  style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
                  animate={
                    activeRolling && !prefersReducedMotion
                      ? {
                          x: [0, driftX, -driftX * 0.8, 0],
                          y: [0, driftY, -driftY * 0.4, 0],
                          rotate: [0, 120, 240, 360],
                        }
                      : { x: 0, y: 0, rotate: 0 }
                  }
                  transition={
                    activeRolling && !prefersReducedMotion
                      ? {
                          duration: 0.45 + (idx % 4) * 0.08,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                      : { duration: 0.25 }
                  }
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <LotteryBallArt
                    seedId={item.id}
                    ballNumber={idx + 1}
                    detail={detail}
                    sizePx={detail === "full" ? 26 : 20}
                  />
                </motion.div>
              );
            })}
          </div>

          <div className="relative z-10 -mt-2 flex h-7 w-32 items-center justify-center rounded-b-xl border-2 border-zinc-500 bg-gradient-to-b from-zinc-700 to-zinc-900 shadow-md">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-sky-300">
              {phase === "tube-rise"
                ? "EXTRACTING"
                : activeRolling
                  ? "AIR JETS ON"
                  : "LOTTO BLOWER"}
            </span>
          </div>
        </div>

        <LotteryWinnerPresenter
          items={items}
          phase={phase}
          nameplateFlipMs={nameplateFlipMs}
          previewLabel={previewLabel}
          lastResult={lastResult}
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>

      {isMultiDraw ? (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-gradient-to-b from-zinc-100 to-zinc-200 px-3.5 py-2 shadow-inner dark:border-zinc-700 dark:from-zinc-800 dark:to-zinc-900">
          {selectedItems.map((item, idx) => {
            const origIdx = Math.max(0, items.findIndex((entry) => entry.id === item.id));
            return (
              <motion.div
                key={`${item.id}-rack-${idx}`}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.06 }}
              >
                <LotteryBallArt
                  seedId={item.id}
                  ballNumber={origIdx + 1}
                  label={item.label}
                  detail="full"
                  sizePx={34}
                  isHighlighted
                />
              </motion.div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
