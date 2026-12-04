// modes/claw-machine/ClawPlushBody.tsx — Geometry renderers for the 8 seeded plush toy creatures
"use client";

import type { ArtPalette } from "@/types";

export const PLUSH_CREATURE_NAMES = [
  "bear",
  "bunny",
  "cat",
  "frog",
  "dino",
  "penguin",
  "octopus",
  "star",
] as const;

interface ClawPlushBodyProps {
  creatureIndex: number;
  palette: ArtPalette;
  isFull: boolean;
}

export function ClawPlushBody({
  creatureIndex,
  palette,
  isFull,
}: ClawPlushBodyProps) {
  const kind = creatureIndex % PLUSH_CREATURE_NAMES.length;

  switch (kind) {
    case 0: // Bear
      return (
        <g>
          <circle cx="15" cy="14" r="5.5" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" />
          <circle cx="33" cy="14" r="5.5" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" />
          <circle cx="15" cy="14" r="2.7" fill={palette.highlight} />
          <circle cx="33" cy="14" r="2.7" fill={palette.highlight} />
          <circle cx="24" cy="24" r="13.5" fill={palette.primary} stroke={palette.dark} strokeWidth="1.2" />
          <ellipse cx="24" cy="28" rx="6.5" ry="5" fill={palette.highlight} />
          <ellipse cx="24" cy="26" rx="2.4" ry="1.7" fill={palette.ink} />
        </g>
      );
    case 1: // Bunny
      return (
        <g>
          <ellipse cx="18" cy="11" rx="3.8" ry="9" transform="rotate(-10 18 11)" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" />
          <ellipse cx="30" cy="11" rx="3.8" ry="9" transform="rotate(10 30 11)" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" />
          <ellipse cx="18" cy="11" rx="1.8" ry="5.5" transform="rotate(-10 18 11)" fill="#fbcfe8" />
          <ellipse cx="30" cy="11" rx="1.8" ry="5.5" transform="rotate(10 30 11)" fill="#fbcfe8" />
          <circle cx="24" cy="27" r="12.5" fill={palette.primary} stroke={palette.dark} strokeWidth="1.2" />
          <ellipse cx="24" cy="30" rx="5.5" ry="4" fill={palette.highlight} />
          <polygon points="22.5,28 25.5,28 24,30" fill="#f43f5e" />
        </g>
      );
    case 2: // Cat
      return (
        <g>
          <polygon points="12,18 14,7 22,14" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" strokeLinejoin="round" />
          <polygon points="36,18 34,7 26,14" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="24" cy="25" r="12.5" fill={palette.primary} stroke={palette.dark} strokeWidth="1.2" />
          {isFull ? (
            <g stroke={palette.ink} strokeWidth="0.9" strokeLinecap="round">
              <line x1="12" y1="26" x2="17" y2="27" />
              <line x1="12" y1="29" x2="17" y2="29" />
              <line x1="36" y1="26" x2="31" y2="27" />
              <line x1="36" y1="29" x2="31" y2="29" />
            </g>
          ) : null}
          <polygon points="22.5,26 25.5,26 24,28" fill="#fb7185" />
        </g>
      );
    case 3: // Frog
      return (
        <g>
          <circle cx="17" cy="15" r="5" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" />
          <circle cx="31" cy="15" r="5" fill={palette.primary} stroke={palette.dark} strokeWidth="1.1" />
          <ellipse cx="24" cy="27" rx="14" ry="11" fill={palette.primary} stroke={palette.dark} strokeWidth="1.2" />
          <ellipse cx="24" cy="31" rx="9" ry="5" fill={palette.highlight} />
          <path d="M18 28 Q24 32.5 30 28" fill="none" stroke={palette.ink} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case 4: // Dino
      return (
        <g>
          <polygon points="18,12 21,6 24,11 27,6 30,12" fill={palette.accent} stroke={palette.dark} strokeWidth="0.9" strokeLinejoin="round" />
          <ellipse cx="24" cy="26" rx="13.5" ry="12" fill={palette.primary} stroke={palette.dark} strokeWidth="1.2" />
          <ellipse cx="24" cy="31" rx="7" ry="4.5" fill={palette.highlight} />
        </g>
      );
    case 5: // Penguin
      return (
        <g>
          <ellipse cx="24" cy="25" rx="12.5" ry="13.5" fill={palette.dark} stroke={palette.ink} strokeWidth="1.2" />
          <ellipse cx="24" cy="27.5" rx="9" ry="9.5" fill="#ffffff" />
          <polygon points="21.5,24 26.5,24 24,28" fill="#f59e0b" stroke="#b45309" strokeWidth="0.7" />
        </g>
      );
    case 6: // Octopus
      return (
        <g>
          <circle cx="24" cy="21" r="12" fill={palette.primary} stroke={palette.dark} strokeWidth="1.2" />
          <g fill={palette.secondary} stroke={palette.dark} strokeWidth="0.9">
            <circle cx="13" cy="34" r="3.4" />
            <circle cx="20" cy="36" r="3.4" />
            <circle cx="28" cy="36" r="3.4" />
            <circle cx="35" cy="34" r="3.4" />
          </g>
        </g>
      );
    default: // Star
      return (
        <polygon
          points="24,7 28.5,17 39.5,18.5 31.2,26 33.4,37 24,31.5 14.6,37 16.8,26 8.5,18.5 19.5,17"
          fill={palette.primary}
          stroke={palette.dark}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      );
  }
}
