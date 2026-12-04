// modes/flip-card/PokerCardSuitCrest.tsx — Seeded poker suit and crest SVG emblems for Flip Card faces
"use client";

import type { ArtPalette } from "@/types";

interface PokerCardSuitCrestProps {
  suitIndex: number;
  crestIndex: number;
  palette: ArtPalette;
  sizePx?: number;
}

export function PokerCardSuitCrest({
  suitIndex,
  crestIndex,
  palette,
  sizePx = 22,
}: PokerCardSuitCrestProps) {
  const suit = suitIndex % 4;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      {/* Subtle crest halo */}
      {crestIndex % 2 === 0 ? (
        <circle
          cx="12"
          cy="12"
          r="10.5"
          fill={palette.highlight}
          fillOpacity="0.45"
          stroke={palette.primary}
          strokeWidth="1"
        />
      ) : (
        <polygon
          points="12,1.5 22.5,12 12,22.5 1.5,12"
          fill={palette.highlight}
          fillOpacity="0.45"
          stroke={palette.primary}
          strokeWidth="1"
        />
      )}

      {suit === 0 ? (
        /* Spade */
        <path
          d="M12 4.5 C9 8.5 5.5 11 5.5 14 C5.5 16.4 7.5 17.8 9.6 17.4 C10.6 17.2 11.2 16.5 11.5 16 L10.3 19.5 L13.7 19.5 L12.5 16 C12.8 16.5 13.4 17.2 14.4 17.4 C16.5 17.8 18.5 16.4 18.5 14 C18.5 11 15 8.5 12 4.5 Z"
          fill={palette.dark}
          stroke={palette.ink}
          strokeWidth="0.6"
        />
      ) : suit === 1 ? (
        /* Heart */
        <path
          d="M12 19 C12 19 5.5 14.5 5.5 10 C5.5 7.8 7.3 6.2 9.3 6.2 C10.7 6.2 11.6 7 12 7.8 C12.4 7 13.3 6.2 14.7 6.2 C16.7 6.2 18.5 7.8 18.5 10 C18.5 14.5 12 19 12 19 Z"
          fill={palette.primary}
          stroke={palette.ink}
          strokeWidth="0.6"
        />
      ) : suit === 2 ? (
        /* Diamond */
        <polygon
          points="12,5 18,12 12,19 6,12"
          fill={palette.secondary}
          stroke={palette.ink}
          strokeWidth="0.6"
        />
      ) : (
        /* Club */
        <path
          d="M12 5.5 A3 3 0 1 0 12 11.2 A3 3 0 1 0 12 5.5 M8.5 10.5 A3 3 0 1 0 10.5 15.8 L11.4 15 L10.2 19.2 L13.8 19.2 L12.6 15 L13.5 15.8 A3 3 0 1 0 15.5 10.5 Z"
          fill={palette.dark}
          stroke={palette.ink}
          strokeWidth="0.5"
        />
      )}
    </svg>
  );
}
