// modes/duck-race/DuckTrackLane.tsx — Pond lane with lily pads, reeds, start gate, ripples, wake, finish arch, and SVG duck
"use client";

import { motion } from "motion/react";
import type { DuckLane } from "./duck-race.logic";
import { DuckIllustration } from "./DuckIllustration";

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
      className={`grid grid-cols-[120px_1fr] items-center gap-3 rounded-lg border px-2.5 py-1.5 transition-colors duration-150 sm:grid-cols-[172px_1fr] ${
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

      <div className="relative flex h-12 items-center overflow-hidden rounded-md bg-gradient-to-b from-sky-100 via-sky-200/85 to-cyan-200/90 px-1.5 dark:from-sky-950/60 dark:via-sky-900/50 dark:to-cyan-950/70">
        {/* Pond decor: reeds & lily pad */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 48"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-65"
        >
          <ellipse cx="90" cy="40" rx="11" ry="3.2" fill="#22c55e" fillOpacity="0.45" />
          <path d="M88 40 L94 40 L90 42 Z" fill="#0ea5e9" fillOpacity="0.6" />
          <ellipse cx="215" cy="11" rx="9" ry="2.6" fill="#16a34a" fillOpacity="0.4" />
          <path d="M12 48 Q14 30 11 14 M16 48 Q19 32 17 18" stroke="#15803d" strokeWidth="1.5" fill="none" strokeOpacity="0.55" />
          <path d="M150 24 Q175 21 200 24 T250 24" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.45" fill="none" />
        </svg>

        {/* Start gate bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 w-1 rounded-full bg-amber-500/75"
        />

        {/* Checkered finish arch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-5 flex w-2.5 flex-col justify-between"
        >
          <span className="h-1.5 w-full rounded-t bg-amber-500" />
          <span className="flex-1 bg-[repeating-linear-gradient(180deg,#18181b_0_4px,#ffffff_4px_8px)] opacity-75 dark:bg-[repeating-linear-gradient(180deg,#f4f4f5_0_4px,#27272a_4px_8px)]" />
          <span className="h-1.5 w-full rounded-b bg-amber-500" />
        </div>

        {/* Wake trail while moving */}
        {isRacing && translateX > 12 ? (
          <div
            aria-hidden="true"
            style={{ width: `${Math.min(48, translateX)}px`, transform: `translate3d(${Math.max(0, translateX - 42)}px, 8px, 0)` }}
            className="pointer-events-none absolute left-1 h-2 rounded-full bg-gradient-to-r from-transparent via-white/60 to-sky-100/80"
          />
        ) : null}

        <motion.div
          animate={{
            x: translateX,
            y: isRacing && !prefersReducedMotion ? [0, -2, 0] : 0,
            rotate: isRacing && !prefersReducedMotion ? [0, -2, 1.5, 0] : 0,
            scale: isWinner && !prefersReducedMotion ? 1.06 : 1,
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
          className="relative z-10 flex items-center gap-1 will-change-transform"
        >
          <DuckIllustration
            seedId={lane.item.id}
            label={lane.item.label}
            detail="full"
            isRacing={isRacing}
            isLeader={isLeader}
            isWinner={isWinner}
            width={50}
            height={38}
            prefersReducedMotion={prefersReducedMotion}
          />

          {isFinished ? (
            <span className="rounded bg-white/85 px-1 font-mono text-[10px] font-bold tabular-nums text-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-100">
              #{rankIndex + 1}
            </span>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
