"use client";

import { motion } from "motion/react";
import type { DuckLane } from "./duck-race.logic";

interface DuckTrackLaneProps {
  lane: DuckLane;
  progress: number;
  trackTravelPx: number;
  isLeader: boolean;
  isWinner: boolean;
  isRacing: boolean;
  isFinished: boolean;
  rankIndex: number;
  prefersReducedMotion: boolean;
}

export function DuckTrackLane({
  lane,
  progress,
  trackTravelPx,
  isLeader,
  isWinner,
  isRacing,
  isFinished,
  rankIndex,
  prefersReducedMotion,
}: DuckTrackLaneProps) {
  const laneNumberLabel = String(lane.laneNumber).padStart(2, "0");
  const translateX = Math.max(0, progress * trackTravelPx);
  const oddsPercent = (lane.probability * 100).toFixed(1);

  return (
    <div
      className={`grid grid-cols-[120px_1fr] items-center gap-3 rounded-lg border px-2.5 py-2 transition-colors duration-150 sm:grid-cols-[172px_1fr] ${
        isWinner
          ? "border-emerald-600 bg-emerald-50/85 dark:border-emerald-400 dark:bg-emerald-950/45"
          : isLeader && isRacing
            ? "border-sky-400/80 bg-sky-50/70 dark:border-sky-500/50 dark:bg-sky-950/25"
            : "border-zinc-200/80 bg-white/85 dark:border-zinc-800 dark:bg-zinc-900/70"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className="inline-flex h-5 w-6 shrink-0 items-center justify-center rounded font-mono text-[11px] font-semibold tabular-nums text-white"
          style={{ backgroundColor: lane.accentHex }}
        >
          {laneNumberLabel}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
            {lane.item.label}
          </p>
          <p className="font-mono text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
            {oddsPercent}%
          </p>
        </div>
      </div>

      <div className="relative flex h-9 items-center overflow-hidden rounded-md bg-sky-100/75 px-1 dark:bg-sky-950/40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-5 w-1.5 bg-[repeating-linear-gradient(180deg,#18181b_0_4px,#ffffff_4px_8px)] opacity-60 dark:bg-[repeating-linear-gradient(180deg,#f4f4f5_0_4px,#27272a_4px_8px)]"
        />

        <motion.div
          animate={{
            x: translateX,
            y: isRacing && !prefersReducedMotion ? [0, -2, 0] : 0,
            rotate: isRacing && !prefersReducedMotion ? [0, -2.5, 1.5, 0] : 0,
            scale: isWinner && !prefersReducedMotion ? 1.08 : 1,
          }}
          transition={{
            x: { duration: 0 },
            y:
              isRacing && !prefersReducedMotion
                ? { duration: 0.42, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.12 },
            rotate:
              isRacing && !prefersReducedMotion
                ? { duration: 0.42, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.12 },
            scale: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
          }}
          className="relative z-10 flex items-center gap-1.5 will-change-transform"
        >
          <svg
            width="32"
            height="24"
            viewBox="0 0 36 28"
            aria-hidden="true"
            className="shrink-0 drop-shadow-xs"
          >
            <path
              d="M4 17 C6 23, 24 24, 28 17 C29 14, 24 13, 21 13 C22 8, 19 4, 15 4 C11 4, 9 7, 10 11 C7 11, 3 13, 4 17 Z"
              fill={lane.accentHex}
            />
            <path
              d="M20 9 L26 10.5 L20 12 Z"
              fill="#f59e0b"
            />
            <circle cx="16.5" cy="8.2" r="1.3" fill="#09090b" />
            <path
              d="M9 17.5 Q14 15 19 17.5"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          {isFinished ? (
            <span className="font-mono text-[10px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-200">
              #{rankIndex + 1}
            </span>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
