// modes/claw-machine/ClawPlushToy.tsx — Seeded plush toy SVG with ribbon bow and optional name tag
"use client";

import { getSeededArtVariation } from "@/lib/art";
import type { ArtDetailLevel } from "@/types";
import { ClawPlushBody, PLUSH_CREATURE_NAMES } from "./ClawPlushBody";

interface ClawPlushToyProps {
  seedId: string;
  label?: string;
  detail?: ArtDetailLevel;
  sizePx?: number;
}

export function ClawPlushToy({
  seedId,
  label,
  detail = "full",
  sizePx = 44,
}: ClawPlushToyProps) {
  const { palette, creatureIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";
  const kind = creatureIndex % PLUSH_CREATURE_NAMES.length;
  const eyeY = kind === 3 ? 15 : kind === 6 ? 20 : 23;
  const eyeXOffset = kind === 3 ? 7 : 4.5;

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg
        width={sizePx}
        height={sizePx}
        viewBox="0 0 48 48"
        aria-label={
          isFull && label
            ? `${PLUSH_CREATURE_NAMES[kind]} plush ${label}`
            : `${PLUSH_CREATURE_NAMES[kind]} plush`
        }
        className="overflow-visible drop-shadow-xs"
      >
        <ClawPlushBody creatureIndex={creatureIndex} palette={palette} isFull={isFull} />

        {/* Glossy button eyes */}
        <circle cx={24 - eyeXOffset} cy={eyeY} r={kind === 3 ? 2.1 : 2} fill="#09090b" />
        <circle cx={24 + eyeXOffset} cy={eyeY} r={kind === 3 ? 2.1 : 2} fill="#09090b" />
        <circle cx={24 - eyeXOffset + 0.6} cy={eyeY - 0.7} r="0.7" fill="#ffffff" />
        <circle cx={24 + eyeXOffset + 0.6} cy={eyeY - 0.7} r="0.7" fill="#ffffff" />

        {/* Cute ribbon bow on chin / collar */}
        <g>
          <polygon points="18,35 24,38 18,41" fill={palette.accent} stroke={palette.ink} strokeWidth="0.6" />
          <polygon points="30,35 24,38 30,41" fill={palette.accent} stroke={palette.ink} strokeWidth="0.6" />
          <circle cx="24" cy="38" r="1.8" fill={palette.secondary} stroke={palette.ink} strokeWidth="0.6" />
        </g>
      </svg>

      {isFull && label ? (
        <span className="-mt-1.5 max-w-[66px] truncate rounded border border-zinc-300 bg-white/95 px-1.5 py-0.5 text-[9px] font-semibold leading-none text-zinc-900 shadow-xs dark:border-zinc-700 dark:bg-zinc-950/95 dark:text-zinc-100">
          {label}
        </span>
      ) : null}
    </div>
  );
}
