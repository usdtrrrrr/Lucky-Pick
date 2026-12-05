// modes/claw-machine/ClawArmArt.tsx — Articulated 3-prong claw with motor housing, cable, and rail carriage
"use client";

import { motion } from "motion/react";

interface ClawArmArtProps {
  clawXPercent: number;
  cableDropPx: number;
  moveDurationSec?: number;
  prongsOpen: boolean;
  isWobbling: boolean;
  prefersReducedMotion: boolean;
  children?: React.ReactNode;
}

export function ClawArmArt({
  clawXPercent,
  cableDropPx,
  moveDurationSec = 0.48,
  prongsOpen,
  isWobbling,
  prefersReducedMotion,
  children,
}: ClawArmArtProps) {
  return (
    <motion.div
      animate={{ left: `${clawXPercent}%` }}
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : { duration: moveDurationSec, ease: [0.25, 0.85, 0.3, 1] }
      }
      className="absolute top-1 z-20 -translate-x-1/2"
    >
      {/* Motor carriage riding on overhead steel rail */}
      <div className="mx-auto flex h-5 w-12 items-center justify-center rounded-md border border-zinc-500 bg-gradient-to-b from-zinc-300 to-zinc-600 shadow-xs dark:border-zinc-600 dark:from-zinc-600 dark:to-zinc-800">
        <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
      </div>

      {/* Steel hoist cable */}
      <motion.div
        animate={{ height: cableDropPx }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { duration: moveDurationSec, ease: [0.16, 1, 0.3, 1] }
        }
        className="mx-auto w-1 bg-gradient-to-r from-zinc-400 via-zinc-200 to-zinc-500"
      />

      {/* Articulated 3-prong mechanical claw */}
      <motion.div
        animate={
          isWobbling && !prefersReducedMotion
            ? { rotate: [-6, 6, -4, 4, 0] }
            : { rotate: 0 }
        }
        transition={{ duration: 0.42, ease: "easeInOut" }}
        className="relative flex flex-col items-center"
      >
        <div className="h-3 w-7 rounded-t-md border border-zinc-500 bg-gradient-to-b from-amber-400 to-amber-600" />
        <svg
          width="52"
          height="28"
          viewBox="0 0 52 28"
          aria-hidden="true"
          className="-mt-0.5 overflow-visible"
        >
          {/* Center rear prong */}
          <path
            d="M26 2 L26 22"
            stroke="#52525b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Left articulated prong */}
          <motion.path
            d="M20 3 L8 14 L15 24"
            fill="none"
            stroke="#71717a"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ rotate: prongsOpen ? 16 : -6 }}
            transition={{ duration: 0.16 }}
            style={{ transformOrigin: "20px 3px" }}
          />
          {/* Right articulated prong */}
          <motion.path
            d="M32 3 L44 14 L37 24"
            fill="none"
            stroke="#71717a"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ rotate: prongsOpen ? -16 : 6 }}
            transition={{ duration: 0.16 }}
            style={{ transformOrigin: "32px 3px" }}
          />
          <circle cx="26" cy="3" r="3" fill="#27272a" />
        </svg>

        {children ? <div className="-mt-4">{children}</div> : null}
      </motion.div>
    </motion.div>
  );
}
