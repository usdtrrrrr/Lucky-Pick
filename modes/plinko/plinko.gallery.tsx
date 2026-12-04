// modes/plinko/plinko.gallery.tsx — Dev gallery registration for Plinko board & disc chip art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { PlinkoDiscChip } from "./PlinkoDiscChip";

function PlinkoGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { palette, patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";

  return (
    <svg
      width={isFull ? 84 : 58}
      height={isFull ? 76 : 52}
      viewBox="0 0 84 76"
      aria-label={isFull ? `Plinko chip ${label}` : "Plinko chip"}
      className="overflow-visible drop-shadow-xs"
    >
      {/* Mini wooden pegboard card */}
      <rect x="4" y="4" width="76" height="68" rx="8" fill="#451a03" stroke="#d97706" strokeWidth="2" />
      {/* Brass pegs */}
      <circle cx="24" cy="20" r="2.3" fill="#fbbf24" />
      <circle cx="42" cy="20" r="2.3" fill="#34d399" />
      <circle cx="60" cy="20" r="2.3" fill="#fbbf24" />
      {/* Mini glossy disc chip */}
      <g transform="translate(42 36)">
        <PlinkoDiscChip radius={10} seedColor={palette.primary} />
      </g>
      {/* Neon divider & slot bottom */}
      <rect x="14" y="54" width="56" height="14" rx="3" fill={palette.secondary} stroke="#fde047" strokeWidth="1" />
      <rect x="41" y="52" width="2" height="16" fill="#38bdf8" />
      {isFull ? (
        <text x="42" y="64" textAnchor="middle" fill="#ffffff" fontSize="7.5" fontWeight="700">
          {label.slice(0, 8)}
        </text>
      ) : (
        <text x="42" y="64" textAnchor="middle" fill="#ffffff" fontSize="7.5" fontWeight="700" fontFamily="monospace">
          #{(patternIndex % 9) + 1}
        </text>
      )}
    </svg>
  );
}

registerGalleryArt({
  id: "plinko",
  title: "Plinko",
  subtitle: "Wooden pegboard, chasing marquee bulbs, neon dividers, spotlight, and glossy disc chip",
  Component: PlinkoGallerySample,
});
