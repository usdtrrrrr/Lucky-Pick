// modes/slot-machine/SlotCabinetFrame.tsx — Chrome & neon casino cabinet with chasing bulbs, payline arrows, coin tray, and win shower
"use client";

import { motion } from "motion/react";
import type { ArtDetailLevel } from "@/types";
import type { VietnameseNameParts } from "@/lib/pick/vietnamese-name-splitter";
import type { ReelPlan } from "./slot-machine.logic";
import { SlotLeverArt } from "./SlotLeverArt";
import { SlotMergeNameplate } from "./SlotMergeNameplate";
import { SlotReelColumn } from "./SlotReelColumn";
import type { SlotMachinePhase } from "./useSlotMachine";

interface SlotCabinetFrameProps {
  reels: ReelPlan[];
  spinRound: number;
  phase: SlotMachinePhase;
  settledReels: boolean[];
  isTeasingReel3: boolean;
  isSkipped: boolean;
  leverPulled: boolean;
  isDisabled: boolean;
  detail: ArtDetailLevel;
  prefersReducedMotion: boolean;
  wonLabel: string | null;
  onPullLever: () => void;
  isSplitMode?: boolean;
  winnerParts?: VietnameseNameParts | null;
}

const MARQUEE_BULBS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const WIN_COINS = [
  { id: 0, leftPct: 14, delay: 0 },
  { id: 1, leftPct: 28, delay: 0.08 },
  { id: 2, leftPct: 44, delay: 0.04 },
  { id: 3, leftPct: 58, delay: 0.12 },
  { id: 4, leftPct: 74, delay: 0.06 },
  { id: 5, leftPct: 86, delay: 0.15 },
];

export function SlotCabinetFrame({
  reels,
  spinRound,
  phase,
  settledReels,
  isTeasingReel3,
  isSkipped,
  leverPulled,
  isDisabled,
  detail,
  prefersReducedMotion,
  wonLabel,
  onPullLever,
  isSplitMode = false,
  winnerParts = null,
}: SlotCabinetFrameProps) {
  const isRevealed = phase === "revealed";

  return (
    <div className="relative flex w-full max-w-2xl items-center justify-center">
      {/* Main chrome casino cabinet */}
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border-4 border-zinc-400 bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 shadow-xl dark:border-zinc-500">
        {/* Neon Jackpot Marquee with chasing LEDs */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-amber-500/70 bg-gradient-to-r from-rose-900 via-rose-700 to-rose-900 px-3 py-2">
          <div className="flex items-center gap-1" aria-hidden="true">
            {MARQUEE_BULBS.slice(0, 5).map((b) => (
              <span
                key={`ml-${b}`}
                style={{ animationDelay: `${b * (isRevealed ? 0.07 : 0.16)}s` }}
                className={`lp-bulb h-2 w-2 rounded-full ${
                  isRevealed ? "bg-amber-200 ring-2 ring-amber-400/60" : "bg-amber-300"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-zinc-950/90 px-3 py-0.5 shadow-inner">
            <span className="font-mono text-[11px] font-black tracking-widest text-amber-300">
              {isTeasingReel3
                ? "2 MATCHED · FINAL REEL"
                : isSplitMode
                  ? "HỌ · ĐỆM · TÊN"
                  : "LUCKY 777"}
            </span>
          </div>

          <div className="flex items-center gap-1" aria-hidden="true">
            {MARQUEE_BULBS.slice(5).map((b) => (
              <span
                key={`mr-${b}`}
                style={{ animationDelay: `${b * (isRevealed ? 0.07 : 0.16)}s` }}
                className={`lp-bulb h-2 w-2 rounded-full ${
                  isRevealed ? "bg-amber-200 ring-2 ring-amber-400/60" : "bg-amber-300"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Reel window with Payline arrows */}
        <div className="relative flex items-center gap-2 bg-gradient-to-b from-zinc-700/60 to-zinc-900/90 px-2.5 py-3 sm:px-3.5">
          {/* Left payline pointer arrow */}
          <svg
            width="14"
            height="22"
            viewBox="0 0 14 22"
            aria-hidden="true"
            className="shrink-0 -translate-y-2.5"
          >
            <polygon
              points="1,3 13,11 1,19"
              fill={isRevealed ? "#fbbf24" : "#f59e0b"}
              stroke="#18181b"
              strokeWidth="1.2"
            />
          </svg>

          <div className="grid flex-1 grid-cols-3 gap-2.5 rounded-xl border-2 border-zinc-500 bg-zinc-950/85 p-2.5 shadow-inner">
            {reels.map((reel) => (
              <SlotReelColumn
                key={reel.reelIndex}
                reel={reel}
                spinRound={spinRound}
                phase={phase}
                isSettled={Boolean(settledReels[reel.reelIndex])}
                isTeasing={isTeasingReel3 && reel.reelIndex === 2}
                isSkipped={isSkipped}
                isSplitMode={isSplitMode}
                detail={detail}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>

          {/* Right payline pointer arrow */}
          <svg
            width="14"
            height="22"
            viewBox="0 0 14 22"
            aria-hidden="true"
            className="shrink-0 -translate-y-2.5"
          >
            <polygon
              points="13,3 1,11 13,19"
              fill={isRevealed ? "#fbbf24" : "#f59e0b"}
              stroke="#18181b"
              strokeWidth="1.2"
            />
          </svg>

          {/* Split Name Merge Overlay */}
          {isSplitMode && (phase === "beat" || phase === "revealed") && winnerParts && wonLabel ? (
            <div className="pointer-events-none absolute inset-x-4 top-1/2 z-30 -translate-y-1/2">
              <SlotMergeNameplate
                parts={winnerParts}
                fullName={wonLabel}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          ) : null}

          {/* Win Coin Shower */}
          {isRevealed && !prefersReducedMotion ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
            >
              {WIN_COINS.map((coin) => (
                <motion.svg
                  key={`${spinRound}-coin-${coin.id}`}
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  style={{ left: `${coin.leftPct}%` }}
                  initial={{ y: -24, opacity: 1, rotate: 0 }}
                  animate={{ y: 210, opacity: [1, 1, 0], rotate: 320 }}
                  transition={{
                    duration: 1.1,
                    delay: coin.delay,
                    ease: [0.2, 0.8, 0.4, 1],
                  }}
                  className="absolute top-0"
                >
                  <circle cx="10" cy="10" r="8.5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.4" />
                  <circle cx="10" cy="10" r="5.5" fill="none" stroke="#fef3c7" strokeWidth="1" />
                </motion.svg>
              ))}
            </div>
          ) : null}
        </div>

        {/* Chrome Coin Tray */}
        <div className="flex items-center justify-between border-t-2 border-zinc-600 bg-gradient-to-b from-zinc-700 to-zinc-800 px-4 py-1.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full border border-amber-800 bg-amber-400 shadow-xs" />
            <span className="h-3 w-3 rounded-full border border-amber-800 bg-amber-300 shadow-xs" />
            {isRevealed ? (
              <span className="h-3 w-3 rounded-full border border-amber-800 bg-amber-400 shadow-xs" />
            ) : null}
          </div>
          <span className="truncate font-mono text-[10px] font-semibold tracking-wider text-zinc-200">
            {isRevealed && wonLabel ? `PAYOUT: ${wonLabel}` : "COIN TRAY"}
          </span>
          <span className="font-mono text-[10px] text-amber-300">
            {isRevealed ? "JACKPOT" : "3X MATCH"}
          </span>
        </div>
      </div>

      {/* Physical side lever */}
      <SlotLeverArt
        leverPulled={leverPulled}
        isDisabled={isDisabled}
        prefersReducedMotion={prefersReducedMotion}
        onPull={onPullLever}
      />
    </div>
  );
}
