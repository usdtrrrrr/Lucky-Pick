// modes/flip-card/PokerCardBackSvg.tsx — Ornate geometric poker card back SVG (full filigree vs simple numbered back)
"use client";

import type { ArtDetailLevel, ArtPalette } from "@/types";

interface PokerCardBackSvgProps {
  seedId: string;
  slotNumber: number;
  palette: ArtPalette;
  patternIndex: number;
  detail: ArtDetailLevel;
}

export function PokerCardBackSvg({
  seedId,
  slotNumber,
  palette,
  patternIndex,
  detail,
}: PokerCardBackSvgProps) {
  const isFull = detail === "full";
  const sanId = seedId.replace(/[^a-zA-Z0-9_-]/g, "");
  const cardNum = String(slotNumber).padStart(2, "0");

  if (!isFull) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border-2 border-indigo-900/20 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-amber-200 shadow-inner">
        <div className="flex h-[82%] w-[82%] items-center justify-center rounded border border-amber-300/35">
          <span className="font-mono text-sm font-bold tabular-nums tracking-tight">
            {slotNumber}
          </span>
        </div>
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 120 160"
      aria-hidden="true"
      className="h-full w-full rounded-xl"
    >
      <defs>
        <pattern
          id={`poker-back-${sanId}`}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="16" height="16" fill={palette.dark} />
          {patternIndex % 2 === 0 ? (
            <path
              d="M8 0 L16 8 L8 16 L0 8 Z"
              fill="none"
              stroke={palette.highlight}
              strokeOpacity="0.24"
              strokeWidth="0.9"
            />
          ) : (
            <circle
              cx="8"
              cy="8"
              r="4.5"
              fill="none"
              stroke={palette.highlight}
              strokeOpacity="0.24"
              strokeWidth="0.9"
            />
          )}
          <circle cx="8" cy="8" r="1.3" fill={palette.accent} fillOpacity="0.45" />
        </pattern>
      </defs>

      {/* Ivory outer poker card trim */}
      <rect x="0" y="0" width="120" height="160" rx="11" fill="#fafaf9" />
      <rect
        x="6"
        y="6"
        width="108"
        height="148"
        rx="7"
        fill={`url(#poker-back-${sanId})`}
        stroke={palette.accent}
        strokeWidth="1.8"
      />
      <rect
        x="11"
        y="11"
        width="98"
        height="138"
        rx="4"
        fill="none"
        stroke="#fef3c7"
        strokeOpacity="0.65"
        strokeWidth="0.9"
      />

      {/* Corner diamonds & card index */}
      <text x="16" y="25" fill="#fef3c7" fontSize="10" fontWeight="700" fontFamily="monospace">
        {cardNum}
      </text>
      <text
        x="104"
        y="142"
        textAnchor="end"
        fill="#fef3c7"
        fontSize="10"
        fontWeight="700"
        fontFamily="monospace"
      >
        {cardNum}
      </text>

      {/* Center geometric medallion */}
      <polygon
        points="60,34 88,80 60,126 32,80"
        fill={palette.primary}
        fillOpacity="0.32"
        stroke="#fde68a"
        strokeWidth="1.6"
      />
      <polygon
        points="60,50 78,80 60,110 42,80"
        fill={palette.secondary}
        fillOpacity="0.55"
        stroke="#fef9c3"
        strokeWidth="1.2"
      />
      <circle cx="60" cy="80" r="11" fill="#09090b" fillOpacity="0.72" stroke="#fcd34d" strokeWidth="1.4" />
      <polygon points="60,72 66,80 60,88 54,80" fill="#fde047" />
    </svg>
  );
}
