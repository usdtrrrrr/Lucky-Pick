// modes/coin-dice/CoinDiceFeltTable.tsx — Green casino felt table with airborne toss height, triple felt bounces, and dust puffs
"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { CoinDicePhase } from "./coin-dice-pacing";
import type { CoinDicePhaseDurations } from "./useCoinDice";

interface CoinDiceFeltTableProps {
  phase: CoinDicePhase;
  phaseDurations?: CoinDicePhaseDurations;
  prefersReducedMotion: boolean;
  children: ReactNode;
}

const DUST_PUFFS = [
  { id: "d1", x: -46, y: 8 },
  { id: "d2", x: 46, y: 8 },
  { id: "d3", x: -24, y: 14 },
  { id: "d4", x: 24, y: 14 },
];

export function CoinDiceFeltTable({
  phase,
  phaseDurations = { tossMs: 1800, bouncesMs: 1400, finalWobbleMs: 2200 },
  prefersReducedMotion,
  children,
}: CoinDiceFeltTableProps) {
  const isAirborne = phase === "tumbling";
  const isBouncing = phase === "bouncing";
  const isLanding = phase === "bouncing" || phase === "settled";

  return (
    <div className="relative flex w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-3xl border-4 border-amber-800 bg-[radial-gradient(circle_at_50%_40%,#15803d_0%,#14532d_72%,#052e16_100%)] px-6 py-5 shadow-inner dark:border-amber-700">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-2xl border border-amber-300/30"
      />

      <motion.div
        animate={
          prefersReducedMotion
            ? { y: 0 }
            : isAirborne
              ? { y: -22 }
              : isBouncing
                ? { y: [-20, 0, -13, 0, -5, 0] }
                : phase === "wobbling"
                  ? { y: [0, -3, 0, -1.5, 0] }
                  : { y: 0 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : isBouncing
              ? {
                  duration: Math.max(0.25, phaseDurations.bouncesMs / 1000),
                  ease: "easeOut",
                }
              : isAirborne
                ? {
                    duration: Math.max(0.25, (phaseDurations.tossMs * 0.5) / 1000),
                    ease: "easeOut",
                  }
                : { duration: 0.45, ease: "easeOut" }
        }
        className="relative z-10"
      >
        {children}
      </motion.div>

      <div className="relative z-0 -mt-3 flex h-7 w-40 items-center justify-center">
        <motion.div
          aria-hidden="true"
          animate={{
            scaleX: isAirborne ? 0.62 : isBouncing ? 0.88 : 1.04,
            opacity: isAirborne ? 0.22 : isBouncing ? 0.36 : 0.48,
          }}
          transition={{ duration: 0.25 }}
          className="h-3.5 w-32 rounded-full bg-zinc-950 blur-[3px]"
        />

        {isLanding && !prefersReducedMotion
          ? DUST_PUFFS.map((puff) => (
              <motion.span
                key={`${phase}-${puff.id}`}
                aria-hidden="true"
                initial={{ opacity: 0.65, scale: 0.5, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 1.9, x: puff.x, y: puff.y }}
                transition={{ duration: 0.48, ease: "easeOut" }}
                className="pointer-events-none absolute h-3.5 w-3.5 rounded-full bg-emerald-100/60"
              />
            ))
          : null}
      </div>
    </div>
  );
}
