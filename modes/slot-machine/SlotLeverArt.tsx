// modes/slot-machine/SlotLeverArt.tsx — Brushed-steel slot machine lever with red ball knob and pull animation
"use client";

import { motion } from "motion/react";

interface SlotLeverArtProps {
  leverPulled: boolean;
  isDisabled: boolean;
  prefersReducedMotion: boolean;
  onPull: () => void;
}

export function SlotLeverArt({
  leverPulled,
  isDisabled,
  prefersReducedMotion,
  onPull,
}: SlotLeverArtProps) {
  const pullRatio = leverPulled && !prefersReducedMotion ? 1 : 0;

  return (
    <button
      type="button"
      onClick={onPull}
      disabled={isDisabled}
      aria-label="Pull slot machine lever"
      className="group hidden sm:flex h-[204px] w-14 shrink-0 flex-col items-center justify-center rounded-r-2xl border-y-2 border-r-2 border-zinc-400 bg-gradient-to-b from-zinc-300 via-zinc-400 to-zinc-600 px-1.5 shadow-md transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-65 dark:border-zinc-600 dark:from-zinc-700 dark:via-zinc-800 dark:to-zinc-900"
    >
      <div className="relative flex h-36 w-10 items-center justify-center">
        {/* Chrome side housing plate */}
        <svg
          width="40"
          height="144"
          viewBox="0 0 40 144"
          aria-hidden="true"
          className="overflow-visible"
        >
          {/* Side mounting bracket */}
          <rect
            x="4"
            y="58"
            width="14"
            height="44"
            rx="5"
            fill="#52525b"
            stroke="#e4e4e7"
            strokeWidth="1.5"
          />
          <circle cx="11" cy="80" r="5" fill="#d4d4d8" stroke="#27272a" strokeWidth="1" />

          {/* Vertical track slot */}
          <rect
            x="19"
            y="18"
            width="7"
            height="108"
            rx="3.5"
            fill="#18181b"
            stroke="#a1a1aa"
            strokeWidth="1"
          />
        </svg>

        {/* Animated chrome shaft + glossy ball knob */}
        <motion.div
          aria-hidden="true"
          animate={{
            y: pullRatio ? 58 : 0,
            rotate: pullRatio ? 14 : 0,
          }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute top-1 left-2.5 flex flex-col items-center origin-bottom"
        >
          <span className="relative h-8 w-8 rounded-full border-2 border-rose-900 bg-gradient-to-br from-rose-400 via-rose-600 to-rose-900 shadow-md">
            <span className="absolute top-1 left-1.5 h-2.5 w-2.5 rounded-full bg-white/75" />
          </span>
          <span className="h-14 w-2 rounded-b-full border-x border-zinc-500 bg-gradient-to-r from-zinc-200 via-white to-zinc-400" />
        </motion.div>
      </div>

      <span className="mt-1 rounded bg-zinc-950/85 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-300">
        Pull
      </span>
    </button>
  );
}
