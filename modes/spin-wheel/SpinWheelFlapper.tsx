// modes/spin-wheel/SpinWheelFlapper.tsx — Spring-mounted game-show flapper pointer that flicks on rim pegs
"use client";

import { motion } from "motion/react";

interface SpinWheelFlapperProps {
  tickSeq: number;
  isSpinning: boolean;
  prefersReducedMotion: boolean;
}

export function SpinWheelFlapper({
  tickSeq,
  isSpinning,
  prefersReducedMotion,
}: SpinWheelFlapperProps) {
  const shouldFlick = isSpinning && tickSeq > 0 && !prefersReducedMotion;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-3.5 left-1/2 z-30 -translate-x-1/2"
    >
      <motion.div
        key={shouldFlick ? `flick-${tickSeq}` : "idle"}
        initial={shouldFlick ? { rotate: -26 } : { rotate: 0 }}
        animate={{ rotate: 0 }}
        transition={
          shouldFlick
            ? { type: "spring", stiffness: 520, damping: 16, mass: 0.45 }
            : { duration: 0.12 }
        }
        className="origin-[20px_10px]"
      >
        <svg
          width="40"
          height="42"
          viewBox="0 0 40 42"
          className="overflow-visible drop-shadow-md"
        >
          {/* Brass housing mount */}
          <rect
            x="11"
            y="0"
            width="18"
            height="13"
            rx="5"
            fill="#d97706"
            stroke="#451a03"
            strokeWidth="1.4"
          />
          {/* Flexible gold-trimmed rubber/metal flapper blade */}
          <path
            d="M14 9 L26 9 L21.8 36 Q20 40 18.2 36 Z"
            fill="#ef4444"
            stroke="#fef3c7"
            strokeWidth="1.8"
          />
          {/* Pivot pin */}
          <circle cx="20" cy="9" r="3.4" fill="#fef08a" stroke="#78350f" strokeWidth="1.2" />
        </svg>
      </motion.div>
    </div>
  );
}
