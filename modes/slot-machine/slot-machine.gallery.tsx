// modes/slot-machine/slot-machine.gallery.tsx — Dev gallery registration for Slot Machine drum & coin art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";

function SlotGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { palette, patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";

  return (
    <svg
      width={isFull ? 96 : 64}
      height={isFull ? 76 : 52}
      viewBox="0 0 96 76"
      aria-label={isFull ? `Slot drum ${label}` : "Slot drum"}
      className="overflow-visible drop-shadow-xs"
    >
      {/* Mini chrome drum shell */}
      <rect x="6" y="8" width="84" height="58" rx="10" fill="#27272a" stroke="#a1a1aa" strokeWidth="2.5" />
      <rect x="12" y="13" width="72" height="48" rx="6" fill="#fafafa" />
      {/* Center payline band */}
      <rect x="12" y="25" width="72" height="24" fill={palette.highlight} stroke="#f59e0b" strokeWidth="1.5" />
      {patternIndex % 2 === 0 ? (
        <circle cx="24" cy="37" r="6" fill={palette.primary} stroke={palette.ink} strokeWidth="1" />
      ) : (
        <polygon points="24,30 30,37 24,44 18,37" fill={palette.primary} stroke={palette.ink} strokeWidth="1" />
      )}
      {isFull ? (
        <text
          x="35"
          y="40"
          fill="#09090b"
          fontSize="10"
          fontWeight="700"
        >
          {label.slice(0, 7)}
        </text>
      ) : (
        <rect x="35" y="34" width="34" height="6" rx="3" fill={palette.secondary} />
      )}
      {/* Top & bottom cylindrical shading */}
      <rect x="12" y="13" width="72" height="9" rx="4" fill="#18181b" fillOpacity="0.22" />
      <rect x="12" y="52" width="72" height="9" rx="4" fill="#18181b" fillOpacity="0.22" />
      {/* Payline indicator triangle */}
      <polygon points="2,32 10,37 2,42" fill="#fbbf24" stroke="#18181b" strokeWidth="0.9" />
    </svg>
  );
}

registerGalleryArt({
  id: "slot-machine",
  title: "Slot Machine",
  subtitle: "Chrome casino cabinet reels, payline arrows, and seeded drum emblems",
  Component: SlotGallerySample,
});
