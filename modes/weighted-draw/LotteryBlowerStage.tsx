// modes/weighted-draw/LotteryBlowerStage.tsx — Clear lottery drum with air jets, extraction tube, nameplate flip, and multi-ball rack
"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ArtDetailLevel, ModePickResult, PoolItem } from "@/types";
import { LotteryBallArt } from "./LotteryBallArt";
import { getItemWeight } from "./weighted-draw.logic";

interface LotteryBlowerStageProps {
  items: PoolItem[];
  isRolling: boolean;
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
  isRolling,
  previewLabel,
  lastResult,
  detail,
  prefersReducedMotion,
}: LotteryBlowerStageProps) {
  const sampleBalls = items.slice(0, DRUM_BALL_COORDS.length);
  const selectedItems = lastResult?.selectedItems ?? [];
  const leadWinner = selectedItems[0] ?? null;
  const isMultiDraw = selectedItems.length > 1;
  const leadIndex = leadWinner ? items.findIndex((i) => i.id === leadWinner.id) : 0;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4">
      <div className="flex w-full flex-col items-center justify-center gap-5 sm:flex-row sm:items-end">
        {/* Clear glass spherical blower chamber */}
        <div className="relative flex flex-col items-center">
          {/* Vertical extraction tube */}
          <div className="relative z-0 -mb-2 flex h-12 w-10 items-end justify-center overflow-hidden rounded-t-full border-2 border-b-0 border-sky-300/70 bg-gradient-to-r from-sky-100/40 via-white/60 to-sky-100/40 dark:border-sky-400/40 dark:from-sky-950/30 dark:via-zinc-900/50 dark:to-sky-950/30">
            {isRolling && !prefersReducedMotion ? (
              <motion.span
                aria-hidden="true"
                animate={{ y: [26, -34] }}
                transition={{ duration: 0.45, repeat: Infinity, ease: "easeIn" }}
                className="h-3.5 w-3.5 rounded-full bg-amber-400/80 shadow-xs"
              />
            ) : null}
          </div>

          {/* Glass sphere */}
          <div className="relative h-44 w-44 overflow-hidden rounded-full border-4 border-zinc-400/80 bg-gradient-to-br from-sky-50/90 via-white/80 to-sky-100/90 shadow-inner dark:border-zinc-600 dark:from-zinc-900/90 dark:via-zinc-950/90 dark:to-sky-950/50">
            {/* Air jets stream */}
            <svg
              viewBox="0 0 160 160"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d="M66 155 Q58 110 72 64"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity={isRolling ? 0.55 : 0.22}
                strokeWidth="2.5"
                strokeDasharray="5 5"
              />
              <path
                d="M94 155 Q104 106 86 58"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity={isRolling ? 0.55 : 0.22}
                strokeWidth="2.5"
                strokeDasharray="5 5"
              />
              {/* Glass reflection crescent */}
              <path
                d="M28 54 A58 58 0 0 1 84 18"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.65"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>

            {/* Tumbling lottery balls */}
            {sampleBalls.map((item, idx) => {
              const coord = DRUM_BALL_COORDS[idx];
              const driftY = idx % 2 === 0 ? -18 : -12;
              const driftX = idx % 3 === 0 ? 10 : -10;
              return (
                <motion.div
                  key={item.id}
                  style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
                  animate={
                    isRolling && !prefersReducedMotion
                      ? {
                          x: [0, driftX, -driftX * 0.8, 0],
                          y: [0, driftY, -driftY * 0.4, 0],
                          rotate: [0, 120, 240, 360],
                        }
                      : { x: 0, y: 0, rotate: 0 }
                  }
                  transition={
                    isRolling && !prefersReducedMotion
                      ? { duration: 0.45 + (idx % 4) * 0.08, repeat: Infinity, ease: "easeInOut" }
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

          {/* Metallic air blower pedestal */}
          <div className="relative z-10 -mt-2 flex h-7 w-32 items-center justify-center rounded-b-xl border-2 border-zinc-500 bg-gradient-to-b from-zinc-700 to-zinc-900 shadow-md">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-sky-300">
              {isRolling ? "AIR JETS ON" : "LOTTO BLOWER"}
            </span>
          </div>
        </div>

        {/* Winning ball presenter holder + nameplate flip */}
        <div className="flex min-w-[210px] flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white/95 px-4 py-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/95">
          <AnimatePresence mode="wait">
            {isRolling ? (
              <motion.div
                key={`rolling-${previewLabel ?? "tick"}`}
                initial={prefersReducedMotion ? false : { opacity: 0.5, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.08 }}
                className="flex flex-col items-center gap-2 text-center"
              >
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Drawing ball...
                </span>
                <p className="max-w-[190px] truncate text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  {previewLabel ?? "Mixing"}
                </p>
              </motion.div>
            ) : leadWinner && lastResult ? (
              <motion.div
                key={lastResult.executedAt}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center gap-2 text-center [perspective:600px]"
              >
                <LotteryBallArt
                  seedId={leadWinner.id}
                  ballNumber={Math.max(1, leadIndex + 1)}
                  detail="full"
                  sizePx={52}
                  isHighlighted
                />

                {/* Brass holder base */}
                <div className="-mt-2 h-2 w-14 rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 shadow-xs" />

                {/* Flipping nameplate */}
                <motion.div
                  initial={prefersReducedMotion ? false : { rotateX: -85, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-lg border border-amber-400/70 bg-amber-50/90 px-3 py-1.5 shadow-xs dark:bg-amber-950/50"
                >
                  <p className="max-w-[200px] truncate text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {leadWinner.label}
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-zinc-600 dark:text-zinc-300">
                    W {formatWeight(getItemWeight(leadWinner))} ·{" "}
                    {((lastResult.probabilitiesByItemId[leadWinner.id] ?? 0) * 100).toFixed(1)}%
                  </p>
                </motion.div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center gap-1.5 py-3 text-center">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  Winner Holder
                </span>
                <p className="max-w-[180px] text-xs text-zinc-500 dark:text-zinc-400">
                  Start draw to send the selected ball up the chute.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Multi-draw ball rack */}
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
