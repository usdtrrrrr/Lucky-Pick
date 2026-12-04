// modes/team-splitter/TeamMascotCrest.tsx — Seeded SVG shield mascot crest with 8 emblems for team banners
"use client";

import { getSeededArtVariation } from "@/lib/art";

interface TeamMascotCrestProps {
  seedId: string;
  accentHex?: string;
  sizePx?: number;
}

export function TeamMascotCrest({
  seedId,
  accentHex,
  sizePx = 30,
}: TeamMascotCrestProps) {
  const { palette, crestIndex } = getSeededArtVariation(seedId);
  const bg = accentHex || palette.primary;
  const emblem = crestIndex % 8;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 36 38"
      aria-hidden="true"
      className="shrink-0 overflow-visible drop-shadow-xs"
    >
      {/* Shield crest silhouette */}
      <path
        d="M18 2 L32 7 V18 C32 27 25 33 18 36 C11 33 4 27 4 18 V7 Z"
        fill={bg}
        stroke="#fef3c7"
        strokeWidth="1.8"
      />
      <path
        d="M18 5 L29 9 V18 C29 25 23.5 30 18 32.6 C12.5 30 7 25 7 18 V9 Z"
        fill="#09090b"
        fillOpacity="0.22"
      />

      {/* 8 seeded mascot emblems */}
      {emblem === 0 ? (
        <polygon points="10,23 12,13 16,17 18,11 20,17 24,13 26,23" fill="#fde047" />
      ) : emblem === 1 ? (
        <polygon points="18,10 20.5,15.5 26,16 21.8,19.8 23,25.5 18,22.5 13,25.5 14.2,19.8 10,16 15.5,15.5" fill="#fef08a" />
      ) : emblem === 2 ? (
        <polygon points="20,9 12,19 17.5,19 15.5,27 24,16.5 18.5,16.5" fill="#fde047" />
      ) : emblem === 3 ? (
        <path d="M18 10 C22 14 24 18 21.5 23 C20.5 25 16 25 14.5 22.5 C12.5 19 14.5 14.5 18 10 Z" fill="#fed7aa" />
      ) : emblem === 4 ? (
        <path d="M9 17 Q14 12 18 19 Q22 12 27 17 L23 23 L18 20 L13 23 Z" fill="#fef9c3" />
      ) : emblem === 5 ? (
        <path d="M18 11 V25 M13 15 H23 M12 21 C14 25.5 22 25.5 24 21" fill="none" stroke="#fef3c7" strokeWidth="2.1" strokeLinecap="round" />
      ) : emblem === 6 ? (
        <polygon points="18,9 25,18 18,27 11,18" fill="#a5f3fc" stroke="#ffffff" strokeWidth="1" />
      ) : (
        <polygon points="12,12 15,24 18,16 21,24 24,12 26,22 18,26 10,22" fill="#fde68a" />
      )}
    </svg>
  );
}
