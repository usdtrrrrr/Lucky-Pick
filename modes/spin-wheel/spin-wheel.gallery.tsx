// modes/spin-wheel/spin-wheel.gallery.tsx — Dev gallery registration for Spin Wheel game-show art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";

function SpinWheelGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { palette, patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";
  const sanId = seedId.replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <svg
      width={isFull ? 84 : 56}
      height={isFull ? 84 : 56}
      viewBox="0 0 84 84"
      aria-label={isFull ? `Spin wheel slice ${label}` : "Spin wheel emblem"}
      className="overflow-visible drop-shadow-xs"
    >
      <defs>
        <radialGradient id={`swg-${sanId}-${detail}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={palette.highlight} stopOpacity="0.9" />
          <stop offset="55%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.dark} />
        </radialGradient>
      </defs>
      {/* Gold outer rim */}
      <circle cx="42" cy="44" r="34" fill="#d97706" stroke="#78350f" strokeWidth="2" />
      {/* Mini wheel face */}
      <circle cx="42" cy="44" r="28" fill={`url(#swg-${sanId}-${detail})`} stroke="#ffffff" strokeWidth="1.2" />
      <path d="M42 44 L42 16 A28 28 0 0 1 70 44 Z" fill={palette.secondary} fillOpacity="0.7" />
      <path d="M42 44 L14 44 A28 28 0 0 1 42 16 Z" fill={palette.accent} fillOpacity="0.45" />
      {/* Flapper triangle */}
      <polygon points="36,4 48,4 42,18" fill="#ef4444" stroke="#fef3c7" strokeWidth="1.2" />
      {/* Rim pegs */}
      <circle cx="42" cy="14" r="1.8" fill="#fef3c7" />
      <circle cx="72" cy="44" r="1.8" fill="#fef3c7" />
      <circle cx="42" cy="74" r="1.8" fill="#fef3c7" />
      <circle cx="12" cy="44" r="1.8" fill="#fef3c7" />
      {/* Center hub */}
      <circle cx="42" cy="44" r={patternIndex % 2 === 0 ? 7 : 8.5} fill="#fbbf24" stroke="#451a03" strokeWidth="1.2" />
      <circle cx="42" cy="44" r="3" fill="#18181b" />
      {isFull ? (
        <text
          x="42"
          y="63"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="7.5"
          fontWeight="700"
        >
          {label.slice(0, 8)}
        </text>
      ) : null}
    </svg>
  );
}

registerGalleryArt({
  id: "spin-wheel",
  title: "Spin Wheel",
  subtitle: "Gold LED rim, rim pegs, glossy wedges, pedestal stand, and spring flapper",
  Component: SpinWheelGallerySample,
});
