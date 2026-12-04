// modes/duck-race/DuckBodyPattern.tsx — Seeded SVG feather pattern overlays for DuckIllustration
"use client";

interface DuckBodyPatternProps {
  patternIndex: number;
  accent: string;
  highlight: string;
}

export function DuckBodyPattern({
  patternIndex,
  accent,
  highlight,
}: DuckBodyPatternProps) {
  switch (patternIndex % 6) {
    case 1:
      return (
        <g opacity="0.45">
          <path d="M22 33 Q24 41 22 48" stroke={highlight} strokeWidth="2.4" fill="none" />
          <path d="M29 33 Q31 41 29 48" stroke={highlight} strokeWidth="2.4" fill="none" />
          <path d="M36 33 Q38 41 36 48" stroke={highlight} strokeWidth="2.4" fill="none" />
        </g>
      );
    case 2:
      return (
        <g fill={accent} fillOpacity="0.65">
          <circle cx="21" cy="38" r="2" />
          <circle cx="28" cy="43" r="1.8" />
          <circle cx="34" cy="36" r="2" />
          <circle cx="42" cy="41" r="1.7" />
        </g>
      );
    case 3:
      return (
        <g fill="none" stroke={highlight} strokeWidth="2" strokeOpacity="0.55" strokeLinecap="round">
          <polyline points="19,37 23,41 19,45" />
          <polyline points="27,37 31,41 27,45" />
        </g>
      );
    case 4:
      return (
        <g fill={accent} fillOpacity="0.8">
          <polygon points="24,35 25,38 28,38 25.5,40 26.5,43 24,41 21.5,43 22.5,40 20,38 23,38" />
          <polygon points="36,39 36.8,41 39,41 37.2,42.3 38,44.5 36,43.2 34,44.5 34.8,42.3 33,41 35.2,41" />
        </g>
      );
    case 5:
      return (
        <g fill={highlight} fillOpacity="0.42">
          <rect x="20" y="36" width="4" height="4" rx="0.5" />
          <rect x="24" y="40" width="4" height="4" rx="0.5" />
          <rect x="28" y="36" width="4" height="4" rx="0.5" />
          <rect x="32" y="40" width="4" height="4" rx="0.5" />
        </g>
      );
    default:
      return null;
  }
}
