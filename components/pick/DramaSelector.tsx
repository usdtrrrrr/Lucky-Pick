// components/pick/DramaSelector.tsx — Compact Arcade segmented selector for Quick, Dramatic, and Epic pacing
"use client";

import { Gauge } from "lucide-react";
import { useDramaLevel } from "@/hooks";
import { DRAMA_LABELS, DRAMA_LEVELS, DRAMA_MULTIPLIERS } from "@/lib/pacing";

export function DramaSelector() {
  const { dramaLevel, setDramaLevel, prefersReducedMotion } = useDramaLevel();

  return (
    <div
      role="group"
      aria-label="Drama pacing"
      title={
        prefersReducedMotion
          ? "Reduced motion active: animations collapse"
          : "Adjust reveal suspense pacing"
      }
      className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-xl border-2 border-zinc-300 bg-white p-0.5 shadow-[0_2px_0_#cbd5e1] dark:border-zinc-700 dark:bg-zinc-950 dark:shadow-[0_2px_0_#09090b]"
    >
      <span
        className="hidden items-center px-1.5 text-rose-700 sm:inline-flex dark:text-amber-300"
        aria-hidden="true"
      >
        <Gauge className="h-3.5 w-3.5" />
      </span>
      {DRAMA_LEVELS.map((level) => {
        const active = dramaLevel === level;
        const mult = DRAMA_MULTIPLIERS[level];
        return (
          <button
            key={level}
            type="button"
            aria-pressed={active}
            title={`${DRAMA_LABELS[level]} (x${mult})`}
            onClick={() => setDramaLevel(level)}
            className={`h-7 rounded-lg px-2 font-display text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap ${
              active
                ? "bg-gradient-to-b from-amber-300 to-amber-500 text-zinc-950 shadow-xs"
                : "text-zinc-600 hover:bg-rose-50 hover:text-rose-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-amber-200"
            }`}
          >
            {DRAMA_LABELS[level]}
          </button>
        );
      })}
    </div>
  );
}
