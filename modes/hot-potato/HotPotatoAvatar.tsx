// modes/hot-potato/HotPotatoAvatar.tsx — Seeded cartoon avatar face SVG with skin tones, hair, and panicked holder expressions
"use client";

import { getSeededArtVariation } from "@/lib/art";
import type { ArtDetailLevel } from "@/types";

interface HotPotatoAvatarProps {
  seedId: string;
  seatNumber: number;
  label?: string;
  detail?: ArtDetailLevel;
  sizePx?: number;
  isHolding?: boolean;
  isVictim?: boolean;
}

const SKIN_TONES = [
  "#fde68a",
  "#fed7aa",
  "#e7b88a",
  "#c68642",
  "#8d5524",
  "#f5d0c5",
] as const;

export function HotPotatoAvatar({
  seedId,
  seatNumber,
  label,
  detail = "full",
  sizePx = 36,
  isHolding = false,
  isVictim = false,
}: HotPotatoAvatarProps) {
  const { palette, skinIndex, hairIndex, expressionIndex } =
    getSeededArtVariation(seedId);
  const skin = SKIN_TONES[skinIndex % SKIN_TONES.length];
  const isFull = detail === "full";
  const hairStyle = hairIndex % 4;

  return (
    <div className="inline-flex flex-col items-center">
      <svg
        width={sizePx}
        height={sizePx}
        viewBox="0 0 40 40"
        aria-label={isFull && label ? `Avatar ${label}` : `Seat ${seatNumber}`}
        className="overflow-visible drop-shadow-xs"
      >
        {/* Collar / jersey shoulders */}
        <path
          d="M9 37 C10 29 30 29 31 37 Z"
          fill={isVictim ? "#e11d48" : palette.primary}
          stroke={palette.ink}
          strokeWidth="1.1"
        />

        {/* Head circle */}
        <circle cx="20" cy="20" r="11" fill={skin} stroke="#18181b" strokeWidth="1.2" />

        {/* Seeded hair silhouettes */}
        {hairStyle === 0 ? (
          <path d="M9 19 C9 9 31 9 31 19 C28 14 12 14 9 19 Z" fill={palette.dark} />
        ) : hairStyle === 1 ? (
          <polygon points="10,17 14,7 19,12 23,6 28,12 31,17 20,14" fill={palette.dark} />
        ) : hairStyle === 2 ? (
          <path d="M8 21 C8 8 32 8 32 21 L30 26 L27 16 L13 16 L10 26 Z" fill={palette.dark} />
        ) : (
          <g>
            <circle cx="11" cy="11" r="4" fill={palette.dark} />
            <circle cx="29" cy="11" r="4" fill={palette.dark} />
            <path d="M9 17 C11 10 29 10 31 17 Z" fill={palette.dark} />
          </g>
        )}

        {/* Eyes & expression */}
        {isVictim ? (
          <g stroke="#09090b" strokeWidth="1.4" strokeLinecap="round">
            <line x1="14" y1="18" x2="17" y2="21" />
            <line x1="17" y1="18" x2="14" y2="21" />
            <line x1="23" y1="18" x2="26" y2="21" />
            <line x1="26" y1="18" x2="23" y2="21" />
          </g>
        ) : (
          <g>
            <circle cx="15.5" cy="20" r={isHolding ? 2.1 : 1.6} fill="#09090b" />
            <circle cx="24.5" cy="20" r={isHolding ? 2.1 : 1.6} fill="#09090b" />
          </g>
        )}

        {/* Mouth */}
        {isHolding || isVictim ? (
          <ellipse cx="20" cy="26" rx="2.8" ry="2.2" fill="#7f1d1d" />
        ) : expressionIndex % 2 === 0 ? (
          <path d="M16 25 Q20 28.5 24 25" fill="none" stroke="#18181b" strokeWidth="1.4" strokeLinecap="round" />
        ) : (
          <line x1="17" y1="25.5" x2="23" y2="25.5" stroke="#18181b" strokeWidth="1.4" strokeLinecap="round" />
        )}

        {/* Sweat drop when holding bomb */}
        {isHolding ? (
          <path d="M32 14 C34 17.5 33.6 20 31.8 20 C30 20 29.8 17.5 32 14 Z" fill="#38bdf8" />
        ) : null}
      </svg>

      {isFull && label ? (
        <span className="-mt-1 max-w-[82px] truncate rounded border border-zinc-200 bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-zinc-900 shadow-xs dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100">
          {label}
        </span>
      ) : null}
    </div>
  );
}
