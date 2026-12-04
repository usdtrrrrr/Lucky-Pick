// modes/duck-race/DuckAccessories.tsx — Seeded SVG accessories (sunglasses, bow tie, party hat, scarf, snorkel, crown)
"use client";

interface DuckAccessoriesProps {
  accessoryIndex: number;
  accentColor: string;
  secondaryColor: string;
}

export function DuckAccessories({
  accessoryIndex,
  accentColor,
  secondaryColor,
}: DuckAccessoriesProps) {
  switch (accessoryIndex % 6) {
    case 0: // Sunglasses
      return (
        <g aria-label="Sunglasses accessory">
          <line x1="40" y1="22.5" x2="54" y2="23" stroke="#18181b" strokeWidth="1.6" />
          <rect x="52" y="19" width="10.5" height="7" rx="2" fill="#09090b" stroke="#f4f4f5" strokeWidth="0.9" />
          <path d="M54 20.5 L57 20.5 L54.5 24 Z" fill="#ffffff" fillOpacity="0.45" />
          <line x1="62.5" y1="22.5" x2="66" y2="23" stroke="#18181b" strokeWidth="1.3" />
        </g>
      );
    case 1: // Bow tie
      return (
        <g aria-label="Bow tie accessory">
          <polygon points="44,34 52,37.5 44,41" fill={accentColor} stroke="#18181b" strokeWidth="0.8" />
          <polygon points="58,34 50,37.5 58,41" fill={accentColor} stroke="#18181b" strokeWidth="0.8" />
          <circle cx="51" cy="37.5" r="2.2" fill={secondaryColor} stroke="#18181b" strokeWidth="0.7" />
        </g>
      );
    case 2: // Party hat
      return (
        <g aria-label="Party hat accessory">
          <polygon points="47,15 55,3 63,15" fill={accentColor} stroke="#18181b" strokeWidth="0.9" />
          <line x1="51" y1="9" x2="59" y2="9" stroke="#ffffff" strokeWidth="1.3" strokeOpacity="0.7" />
          <line x1="49" y1="12.5" x2="61" y2="12.5" stroke={secondaryColor} strokeWidth="1.5" />
          <circle cx="55" cy="2.6" r="2.4" fill="#fde047" stroke="#18181b" strokeWidth="0.7" />
        </g>
      );
    case 3: // Scarf
      return (
        <g aria-label="Scarf accessory">
          <path
            d="M41 33 C47 36, 56 36, 61 32 C62 34, 60 37.5, 52 38 C45 38, 40 36, 41 33 Z"
            fill={accentColor}
            stroke="#18181b"
            strokeWidth="0.8"
          />
          <path
            d="M42 35 L35 45 L41 46 L46 37 Z"
            fill={secondaryColor}
            stroke="#18181b"
            strokeWidth="0.8"
          />
          <line x1="36.5" y1="43" x2="41.5" y2="44" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.6" />
        </g>
      );
    case 4: // Snorkel
      return (
        <g aria-label="Snorkel accessory">
          <path
            d="M44 10 L41 25 C41 28, 47 29, 55 28"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect x="42.5" y="7" width="3.5" height="4" rx="1" fill="#f97316" />
          <rect x="52" y="19.5" width="9.5" height="6.5" rx="2.5" fill="#bae6fd" fillOpacity="0.75" stroke="#0369a1" strokeWidth="1.3" />
        </g>
      );
    default: // Crown
      return (
        <g aria-label="Crown accessory">
          <polygon
            points="46,15 47,7 51.5,11 55,5.5 58.5,11 63,7 64,15"
            fill="#fbbf24"
            stroke="#92400e"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <circle cx="55" cy="12" r="1.4" fill="#e11d48" />
          <circle cx="49.5" cy="12.6" r="1" fill="#0ea5e9" />
          <circle cx="60.5" cy="12.6" r="1" fill="#10b981" />
        </g>
      );
  }
}
