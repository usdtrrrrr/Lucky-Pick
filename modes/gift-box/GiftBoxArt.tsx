// modes/gift-box/GiftBoxArt.tsx — Seeded gift box SVG with paper patterns, satin ribbon bows, lid pop, rays, and sparkles
"use client";

import { motion } from "motion/react";
import { getSeededArtVariation } from "@/lib/art";
import type { ArtDetailLevel } from "@/types";
import type { GiftBoxRarityTier } from "./gift-box.logic";

interface GiftBoxArtProps {
  seedId: string;
  boxNumber: number;
  detail?: ArtDetailLevel;
  boxState?: "sealed" | "shaking" | "opening" | "opened";
  tier?: GiftBoxRarityTier | null;
  prizeLabel?: string;
  sizePx?: number;
  prefersReducedMotion?: boolean;
  onShakeComplete?: () => void;
  onRevealComplete?: () => void;
}

const RAY_ANGLES = [-55, -28, 0, 28, 55];

export function GiftBoxArt({
  seedId,
  boxNumber,
  detail = "full",
  boxState = "sealed",
  tier = null,
  prizeLabel,
  sizePx = 82,
  prefersReducedMotion = false,
  onShakeComplete,
  onRevealComplete,
}: GiftBoxArtProps) {
  const { palette, patternIndex } = getSeededArtVariation(seedId);
  const sanId = seedId.replace(/[^a-zA-Z0-9_-]/g, "");
  const isFull = detail === "full";
  const isShaking = boxState === "shaking";
  const isOpening = boxState === "opening";
  const isOpen = isOpening || boxState === "opened";
  const isLegendary = tier === "Legendary";
  const patId = `gift-pat-${sanId}-${detail}`;

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Light rays & sparkles when opened */}
      {isOpen ? (
        <motion.svg
          width={sizePx * 1.45}
          height={sizePx * 0.9}
          viewBox="0 0 120 74"
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute -top-5 z-0 overflow-visible"
        >
          {RAY_ANGLES.map((deg) => (
            <polygon
              key={deg}
              points="60,64 52,6 68,6"
              transform={`rotate(${deg} 60 64)`}
              fill={isLegendary ? "#fbbf24" : palette.accent}
              fillOpacity={isLegendary ? 0.34 : 0.2}
            />
          ))}
          <circle cx="24" cy="24" r="2.2" fill={isLegendary ? "#fde047" : "#ffffff"} />
          <circle cx="96" cy="22" r="2.4" fill={isLegendary ? "#fde047" : "#ffffff"} />
          <polygon points="60,4 62,10 68,12 62,14 60,20 58,14 52,12 58,10" fill={isLegendary ? "#fbbf24" : palette.highlight} />
        </motion.svg>
      ) : null}

      <motion.svg
        width={sizePx}
        height={sizePx}
        viewBox="0 0 80 80"
        aria-hidden="true"
        animate={
          isShaking && !prefersReducedMotion
            ? {
                x: [0, -5, 5, -4, 4, -2, 0],
                rotate: [0, -3.5, 3.5, -2.5, 2.5, -1, 0],
              }
            : { x: 0, rotate: 0 }
        }
        transition={{ duration: 0.44, ease: "easeInOut" }}
        onAnimationComplete={() => {
          if (isShaking) onShakeComplete?.();
        }}
        className="relative z-10 overflow-visible drop-shadow-xs"
      >
        <defs>
          <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill={palette.primary} />
            {patternIndex % 4 === 0 ? (
              <circle cx="6" cy="6" r="2.1" fill={palette.highlight} fillOpacity="0.45" />
            ) : patternIndex % 4 === 1 ? (
              <path d="M0 12 L12 0 M-3 3 L3 -3 M9 15 L15 9" stroke={palette.highlight} strokeOpacity="0.38" strokeWidth="2.2" />
            ) : patternIndex % 4 === 2 ? (
              <polygon points="6,1 11,6 6,11 1,6" fill={palette.secondary} fillOpacity="0.55" />
            ) : (
              <rect x="0" y="0" width="6" height="6" fill={palette.secondary} fillOpacity="0.4" />
            )}
          </pattern>
        </defs>

        {/* Box base */}
        <rect
          x="14"
          y="33"
          width="52"
          height="38"
          rx="4"
          fill={`url(#${patId})`}
          stroke={palette.ink}
          strokeWidth="1.5"
        />
        {/* Vertical & horizontal satin ribbons on base */}
        <rect x="35" y="33" width="10" height="38" fill={palette.accent} stroke={palette.ink} strokeWidth="0.9" />
        <rect x="14" y="48" width="52" height="8" fill={palette.accent} fillOpacity="0.9" />

        {/* Box number badge when sealed/simple */}
        {!isOpen || !isFull ? (
          <g>
            <rect
              x="29"
              y="44"
              width="22"
              height="15"
              rx="4"
              fill="#ffffff"
              fillOpacity="0.94"
              stroke={palette.ink}
              strokeWidth="0.9"
            />
            <text
              x="40"
              y="55"
              textAnchor="middle"
              fill="#09090b"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              {boxNumber}
            </text>
          </g>
        ) : null}

        {/* Pop-off Lid + Satin Bow */}
        <motion.g
          animate={
            isOpen && !prefersReducedMotion
              ? { y: -26, x: -6, rotate: -18, opacity: 0.15 }
              : isOpen
                ? { opacity: 0 }
                : { y: 0, x: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Bow loops */}
          <path
            d="M40 24 C29 11 20 18 29 24 C34 26 38 25 40 24 Z"
            fill={palette.accent}
            stroke={palette.ink}
            strokeWidth="1.1"
          />
          <path
            d="M40 24 C51 11 60 18 51 24 C46 26 42 25 40 24 Z"
            fill={palette.accent}
            stroke={palette.ink}
            strokeWidth="1.1"
          />
          {/* Overhanging lid */}
          <rect
            x="10"
            y="24"
            width="60"
            height="12"
            rx="3.5"
            fill={palette.secondary}
            stroke={palette.ink}
            strokeWidth="1.5"
          />
          <rect x="35" y="24" width="10" height="12" fill={palette.accent} />
          <circle cx="40" cy="24" r="3.5" fill={palette.highlight} stroke={palette.ink} strokeWidth="1" />
        </motion.g>
      </motion.svg>

      {/* Rising prize card on reveal */}
      {isOpen && isFull && prizeLabel ? (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.9 }}
          animate={{ opacity: 1, y: -4, scale: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.38, delay: 0.08, ease: [0.16, 1, 0.3, 1] }
          }
          onAnimationComplete={() => {
            if (isOpening) onRevealComplete?.();
          }}
          className={`relative z-20 -mt-12 max-w-[140px] rounded-lg border-2 bg-white/95 px-2.5 py-1.5 text-center shadow-md dark:bg-zinc-950/95 ${
            isLegendary
              ? "border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.6)]"
              : "border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.35)]"
          }`}
        >
          <span className="line-clamp-2 block text-xs font-bold leading-tight text-zinc-950 dark:text-zinc-50">
            {prizeLabel}
          </span>
        </motion.div>
      ) : null}
    </div>
  );
}
