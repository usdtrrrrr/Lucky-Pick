// modes/duck-race/DuckIllustration.tsx — Layered SVG duck with belly shading, pattern, wing, feet, and seeded accessory
"use client";

import { getSeededArtVariation } from "@/lib/art";
import type { ArtDetailLevel } from "@/types";
import { DuckAccessories } from "./DuckAccessories";
import { DuckBodyPattern } from "./DuckBodyPattern";

interface DuckIllustrationProps {
  seedId: string;
  label?: string;
  detail?: ArtDetailLevel;
  isRacing?: boolean;
  isLeader?: boolean;
  isWinner?: boolean;
  width?: number;
  height?: number;
  prefersReducedMotion?: boolean;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "duck";
}

export function DuckIllustration({
  seedId,
  label,
  detail = "full",
  isRacing = false,
  isLeader = false,
  isWinner = false,
  width = 88,
  height = 68,
  prefersReducedMotion = false,
}: DuckIllustrationProps) {
  const variation = getSeededArtVariation(seedId);
  const { palette, accessoryIndex, patternIndex } = variation;
  const uid = sanitizeId(seedId);
  const gradId = `duck-grad-${uid}-${detail}`;
  const isFull = detail === "full";

  return (
    <div className="relative inline-flex flex-col items-center">
      {isFull && label ? (
        <span
          className={`mb-0.5 max-w-[96px] truncate rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none shadow-xs ${
            isWinner
              ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950"
              : isLeader
                ? "bg-amber-400 text-zinc-950"
                : "bg-white/95 text-zinc-900 ring-1 ring-zinc-300 dark:bg-zinc-900/95 dark:text-zinc-100 dark:ring-zinc-700"
          }`}
        >
          {label}
        </span>
      ) : null}

      <svg
        width={width}
        height={height}
        viewBox="0 0 84 64"
        aria-label={label ? `Duck ${label}` : "Racing duck"}
        className="overflow-visible drop-shadow-xs"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="45%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.secondary} />
          </linearGradient>
        </defs>

        {isFull ? (
          <g opacity="0.72">
            {/* Paddling orange webbed feet below waterline */}
            <path d="M27 50 L24 58 L20 57 L24 60 L29 59 Z" fill="#f97316" stroke="#c2410c" strokeWidth="0.7" />
            <path d="M40 50 L38 58 L34 57 L38 60 L43 59 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="0.7" />
            <ellipse cx="33" cy="51" rx="22" ry="3.2" fill="#38bdf8" fillOpacity="0.32" />
          </g>
        ) : null}

        {/* Tail feather */}
        <path
          d="M15 35 C7 30, 6 24, 13 27 C11 22, 16 21, 20 29 Z"
          fill={palette.secondary}
          stroke={palette.dark}
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Layered duck body */}
        <path
          d="M13 36 C13 48, 28 52, 46 49 C56 47, 60 39, 56 32 C53 28, 46 28, 42 30 C34 29, 20 29, 13 36 Z"
          fill={isFull ? `url(#${gradId})` : palette.primary}
          stroke={palette.dark}
          strokeWidth="1.2"
        />

        {/* Belly shading */}
        {isFull ? (
          <path
            d="M18 42 C24 49, 43 50, 52 43 C44 45.5, 27 45.5, 18 42 Z"
            fill={palette.highlight}
            fillOpacity="0.65"
          />
        ) : null}

        {/* Body pattern */}
        {isFull ? (
          <DuckBodyPattern
            patternIndex={patternIndex}
            accent={palette.accent}
            highlight={palette.highlight}
          />
        ) : null}

        {/* Flapping wing */}
        <g
          className={isRacing && !prefersReducedMotion ? "animate-bounce" : ""}
          style={{ transformOrigin: "33px 37px" }}
        >
          <path
            d="M23 36 C28 32, 39 33, 42 39 C37 44, 27 43, 23 36 Z"
            fill={palette.secondary}
            stroke={palette.dark}
            strokeWidth="1"
          />
          {isFull ? (
            <path d="M27 37 Q33 36 38 39" fill="none" stroke={palette.highlight} strokeWidth="1.2" strokeLinecap="round" />
          ) : null}
        </g>

        {/* Neck & Head */}
        <circle
          cx="52"
          cy="24"
          r="11.5"
          fill={isFull ? `url(#${gradId})` : palette.primary}
          stroke={palette.dark}
          strokeWidth="1.2"
        />

        {/* Bill with nostril */}
        <path
          d="M62 22 C69 21, 76 23, 76 25.5 C76 28.5, 67 29.5, 61.5 27.5 Z"
          fill="#f59e0b"
          stroke="#b45309"
          strokeWidth="1"
        />
        {isFull ? (
          <>
            <path d="M62 25.6 Q69 26.5 74 25.5" fill="none" stroke="#b45309" strokeWidth="0.9" />
            <ellipse cx="66.5" cy="23.5" rx="1.1" ry="0.7" fill="#78350f" />
          </>
        ) : null}

        {/* Eye with highlight */}
        <circle cx="56.5" cy="21.5" r="2.7" fill="#09090b" />
        <circle cx="57.4" cy="20.6" r="1" fill="#ffffff" />

        {/* Cheek blush in full detail */}
        {isFull ? (
          <ellipse cx="52.5" cy="26.5" rx="2.6" ry="1.5" fill="#fb7185" fillOpacity="0.48" />
        ) : null}

        {/* Seeded accessory */}
        {isFull ? (
          <DuckAccessories
            accessoryIndex={accessoryIndex}
            accentColor={palette.accent}
            secondaryColor={palette.dark}
          />
        ) : null}

        {/* Waterline wave ripple across bottom */}
        <path
          d="M10 49 Q22 47 34 49 T58 49"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>
    </div>
  );
}
