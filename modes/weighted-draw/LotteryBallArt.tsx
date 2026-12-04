// modes/weighted-draw/LotteryBallArt.tsx — Glossy SVG lottery ball with radial shading and optional number/label plate
"use client";

import { getSeededArtVariation } from "@/lib/art";
import type { ArtDetailLevel } from "@/types";

interface LotteryBallArtProps {
  seedId: string;
  ballNumber?: number;
  label?: string;
  detail?: ArtDetailLevel;
  sizePx?: number;
  isHighlighted?: boolean;
}

export function LotteryBallArt({
  seedId,
  ballNumber = 1,
  label,
  detail = "full",
  sizePx = 38,
  isHighlighted = false,
}: LotteryBallArtProps) {
  const { palette } = getSeededArtVariation(seedId);
  const sanId = seedId.replace(/[^a-zA-Z0-9_-]/g, "");
  const isFull = detail === "full";
  const gradId = `lotto-ball-${sanId}-${detail}`;

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <svg
        width={sizePx}
        height={sizePx}
        viewBox="0 0 40 40"
        aria-label={isFull && label ? `Lottery ball ${ballNumber}: ${label}` : "Lottery ball"}
        className="overflow-visible drop-shadow-xs"
      >
        <defs>
          <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="48%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.dark} />
          </radialGradient>
        </defs>

        <circle
          cx="20"
          cy="20"
          r="18"
          fill={`url(#${gradId})`}
          stroke={isHighlighted ? "#fbbf24" : palette.ink}
          strokeWidth={isHighlighted ? 2.2 : 1.1}
        />

        {/* Glossy specular shine arc */}
        <ellipse
          cx="14"
          cy="11.5"
          rx="5.2"
          ry="2.6"
          transform="rotate(-24 14 11.5)"
          fill="#ffffff"
          fillOpacity="0.65"
        />

        {/* Center stamped number circle in full mode; pure glossy orb in simple/dense */}
        {isFull ? (
          <g>
            <circle cx="20" cy="21" r="8.5" fill="#ffffff" fillOpacity="0.94" />
            <text
              x="20"
              y="24"
              textAnchor="middle"
              fill="#09090b"
              fontSize="9.5"
              fontWeight="800"
              fontFamily="monospace"
            >
              {ballNumber}
            </text>
          </g>
        ) : (
          <circle cx="20" cy="21" r="4.5" fill={palette.accent} fillOpacity="0.45" />
        )}
      </svg>

      {isFull && label ? (
        <span className="max-w-[82px] truncate rounded border border-amber-400/70 bg-zinc-950 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-200 shadow-xs">
          {label}
        </span>
      ) : null}
    </div>
  );
}
