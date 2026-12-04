// modes/digit-roller/digit-roller.gallery.tsx — Dev gallery registration for Split-Flap Departure Board
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";

function DigitRollerGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { palette, patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";
  const digitLeft = String((patternIndex * 3 + label.length) % 10);
  const digitRight = String((patternIndex * 7 + seedId.charCodeAt(0)) % 10);

  return (
    <svg
      width={isFull ? 104 : 68}
      height={isFull ? 82 : 54}
      viewBox="0 0 104 82"
      aria-label={isFull ? `Split-flap departure unit ${label}` : "Split-flap departure unit"}
      className="overflow-visible drop-shadow-xs"
    >
      {/* Thin brass frame */}
      <rect x="3" y="4" width="98" height="74" rx="8" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
      {/* Dark housing */}
      <rect x="6" y="7" width="92" height="68" rx="6" fill="#18181b" stroke="#09090b" strokeWidth="1" />
      {/* 4 corner screws */}
      <circle cx="11" cy="12" r="2.2" fill="#a1a1aa" />
      <circle cx="93" cy="12" r="2.2" fill="#a1a1aa" />
      <circle cx="11" cy="70" r="2.2" fill="#a1a1aa" />
      <circle cx="93" cy="70" r="2.2" fill="#a1a1aa" />

      {/* Top engraved label plate (full detail) or serial strip (simple detail) */}
      <rect x="20" y="9.5" width="64" height="10" rx="2" fill="#09090b" stroke="#d97706" strokeWidth="0.8" />
      {isFull ? (
        <text x="52" y="17" textAnchor="middle" fill="#fde68a" fontSize="6.5" fontWeight="700">
          {label.slice(0, 10).toUpperCase()}
        </text>
      ) : (
        <rect x="32" y="13" width="40" height="3" rx="1.5" fill={palette.primary} />
      )}

      {/* Two split-flap digit cards */}
      {[18, 56].map((tileX, idx) => (
        <g key={tileX}>
          <rect x={tileX} y="23" width="30" height="36" rx="4" fill="#09090b" stroke="#3f3f46" strokeWidth="1" />
          <rect x={tileX + 2} y="25" width="26" height="15" rx="2" fill="#27272a" />
          <rect x={tileX + 2} y="42" width="26" height="15" rx="2" fill="#18181b" />
          <text x={tileX + 15} y="48" textAnchor="middle" fill="#fef3c7" fontSize="22" fontWeight="800">
            {idx === 0 ? digitLeft : digitRight}
          </text>
          {/* Hinge gap & shadow */}
          <rect x={tileX + 1} y="40.2" width="28" height="1.6" fill="#09090b" />
          <rect x={tileX + 2} y="41.8" width="26" height="3" fill="#000000" fillOpacity="0.45" />
          <circle cx={tileX + 1.5} cy="41" r="1" fill="#d4d4d8" />
          <circle cx={tileX + 28.5} cy="41" r="1" fill="#d4d4d8" />
        </g>
      ))}

      {/* Bottom remaining-numbers counter plate */}
      <rect x="22" y="63" width="60" height="9" rx="2" fill="#09090b" stroke="#b45309" strokeWidth="0.8" />
      {isFull ? (
        <text x="52" y="69.5" textAnchor="middle" fill="#fcd34d" fontSize="5.8" fontWeight="700">
          REM {digitLeft}
          {digitRight} / 99
        </text>
      ) : (
        <rect x="36" y="66" width="32" height="3" rx="1.5" fill={palette.highlight} />
      )}
    </svg>
  );
}

registerGalleryArt({
  id: "digit-roller",
  title: "Digit Roller",
  subtitle: "Brass-framed split-flap departure board with screw housing, hinge shadow, and counter plate",
  Component: DigitRollerGallerySample,
});
