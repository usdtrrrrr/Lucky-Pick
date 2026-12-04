// modes/coin-dice/coin-dice.gallery.tsx — Dev gallery registration for Coin & Dice embossed 3D art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";

function CoinDiceGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { palette, patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";
  const pipCount = (patternIndex % 6) + 1;

  return (
    <svg
      width={isFull ? 90 : 62}
      height={isFull ? 58 : 42}
      viewBox="0 0 90 58"
      aria-label={isFull ? `Coin & Die ${label}` : "Coin & Die"}
      className="overflow-visible drop-shadow-xs"
    >
      {/* Green felt patch */}
      <rect x="2" y="2" width="86" height="54" rx="10" fill="#14532d" stroke="#b45309" strokeWidth="2" />
      {/* Gold embossed coin */}
      <circle cx="28" cy="27" r="16" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
      <circle cx="28" cy="27" r="12" fill="none" stroke="#92400e" strokeWidth="1" strokeDasharray="2 2" />
      <circle cx="28" cy="25" r="4" fill={palette.primary} />
      {isFull ? (
        <text x="28" y="38" textAnchor="middle" fill="#451a03" fontSize="6.2" fontWeight="800">
          {label.slice(0, 6)}
        </text>
      ) : null}

      {/* Rounded pipped die */}
      <rect x="52" y="12" width="26" height="26" rx="5" fill="#fafaf9" stroke={palette.ink} strokeWidth="1.4" />
      <circle cx="65" cy="25" r="2.2" fill="#09090b" />
      {pipCount > 1 ? <circle cx="59" cy="19" r="2" fill={palette.primary} /> : null}
      {pipCount > 2 ? <circle cx="71" cy="31" r="2" fill={palette.primary} /> : null}
    </svg>
  );
}

registerGalleryArt({
  id: "coin-dice",
  title: "Coin & Dice",
  subtitle: "Gold coin with milled ridges, pipped die on casino felt with dust puffs",
  Component: CoinDiceGallerySample,
});
