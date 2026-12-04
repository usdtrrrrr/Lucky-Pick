// modes/hot-potato/HotPotatoBombArt.tsx — Cartoon bomb SVG with worried face, shortening sparking fuse, and comic BOOM explosion
"use client";

import { motion } from "motion/react";

interface HotPotatoBombArtProps {
  fuseRemaining: number;
  isPassing: boolean;
  isBoom: boolean;
  prefersReducedMotion: boolean;
}

export function HotPotatoBombArt({
  fuseRemaining,
  isPassing,
  isBoom,
  prefersReducedMotion,
}: HotPotatoBombArtProps) {
  const ratio = Math.max(0.08, Math.min(1, fuseRemaining));
  const sparkX = 48 + ratio * 18;
  const sparkY = 18 - Math.sin(ratio * Math.PI) * 9;
  const shakeAmplitude = isPassing ? 1.5 + (1 - ratio) * 3.5 : 0;

  if (isBoom) {
    return (
      <motion.svg
        width="82"
        height="72"
        viewBox="0 0 82 72"
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { scale: 0.6, rotate: -8 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-visible drop-shadow-md"
      >
        {/* Outer comic starburst */}
        <polygon
          points="41,3 50,18 68,8 61,27 79,34 62,45 73,61 52,55 44,70 34,55 14,63 22,45 4,37 21,26 12,10 31,19"
          fill="#ef4444"
          stroke="#7f1d1d"
          strokeWidth="2"
        />
        <polygon
          points="41,12 48,24 60,17 55,30 67,35 55,43 62,54 48,50 42,61 35,50 22,55 27,42 15,37 27,30 21,19 34,25"
          fill="#fbbf24"
        />
        {/* Debris shards & smoke puffs */}
        <circle cx="14" cy="14" r="4" fill="#71717a" fillOpacity="0.6" />
        <circle cx="69" cy="56" r="4.5" fill="#71717a" fillOpacity="0.55" />
        <rect x="64" y="10" width="4" height="4" transform="rotate(28 66 12)" fill="#27272a" />
        <rect x="11" y="54" width="4" height="4" transform="rotate(-18 13 56)" fill="#27272a" />
        <text
          x="41"
          y="41"
          textAnchor="middle"
          fill="#450a0a"
          fontSize="13.5"
          fontWeight="900"
          fontFamily="sans-serif"
          letterSpacing="-0.5"
        >
          BOOM!
        </text>
      </motion.svg>
    );
  }

  return (
    <motion.svg
      width="68"
      height="66"
      viewBox="0 0 72 70"
      aria-hidden="true"
      animate={
        isPassing && !prefersReducedMotion
          ? {
              x: [-shakeAmplitude, shakeAmplitude, -shakeAmplitude, 0],
              rotate: [-4, 4, -3, 0],
            }
          : { x: 0, rotate: 0 }
      }
      transition={
        isPassing && !prefersReducedMotion
          ? { duration: 0.16, repeat: Infinity }
          : { duration: 0.14 }
      }
      className="overflow-visible drop-shadow-sm"
    >
      {/* Brass fuse cap */}
      <rect x="28" y="17" width="12" height="7" rx="2" fill="#71717a" stroke="#18181b" strokeWidth="1.2" />

      {/* Burning fuse rope */}
      <path
        d={`M34 17 Q42 8 ${sparkX.toFixed(1)} ${sparkY.toFixed(1)}`}
        fill="none"
        stroke="#d6d3d1"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Sizzling fuse sparks */}
      <g transform={`translate(${sparkX.toFixed(1)} ${sparkY.toFixed(1)})`}>
        <polygon points="0,-6 2,-2 6,0 2,2 0,6 -2,2 -6,0 -2,-2" fill="#fbbf24" />
        <circle cx="0" cy="0" r="2.3" fill="#ef4444" />
      </g>

      {/* Cast-iron bomb sphere */}
      <circle
        cx="34"
        cy="43"
        r="21"
        fill={ratio < 0.35 ? "#450a0a" : "#18181b"}
        stroke="#09090b"
        strokeWidth="1.5"
      />
      {/* Specular gloss highlight */}
      <ellipse cx="26" cy="33" rx="6" ry="3.2" transform="rotate(-28 26 33)" fill="#ffffff" fillOpacity="0.24" />

      {/* Worried cartoon eyebrows & eyes */}
      <path d="M22 36 L29 33" stroke="#e4e4e7" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M46 36 L39 33" stroke="#e4e4e7" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="26.5" cy="40" r="3.2" fill="#ffffff" />
      <circle cx="41.5" cy="40" r="3.2" fill="#ffffff" />
      <circle cx="27" cy="40.5" r="1.4" fill="#09090b" />
      <circle cx="41" cy="40.5" r="1.4" fill="#09090b" />

      {/* Nervous wavy frown */}
      <path
        d="M27 51 Q30.5 47 34 50.5 Q37.5 47 41 51"
        fill="none"
        stroke="#e4e4e7"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Sweat drop when passing */}
      {isPassing ? (
        <path
          d="M52 34 C54.5 38 54 41 51.8 41 C49.6 41 49.5 38 52 34 Z"
          fill="#38bdf8"
          stroke="#0284c7"
          strokeWidth="0.6"
        />
      ) : null}
    </motion.svg>
  );
}
