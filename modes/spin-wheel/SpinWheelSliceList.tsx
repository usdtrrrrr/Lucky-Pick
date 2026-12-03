// modes/spin-wheel/SpinWheelSliceList.tsx — Collapsible multi-column wheel slice odds list
"use client";

import { CollapsibleOddsSection } from "@/components";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { DensityTier } from "@/types";
import type { WheelSlice } from "./spin-wheel.logic";

interface SpinWheelSliceListProps {
  slices: WheelSlice[];
  isSpinning: boolean;
  winningItemId: string | null;
  densityTier: DensityTier;
}

export function SpinWheelSliceList({
  slices,
  isSpinning,
  winningItemId,
  densityTier,
}: SpinWheelSliceListProps) {
  return (
    <div className="shrink-0 p-3 sm:px-5">
      <CollapsibleOddsSection
        title="Wheel slices"
        itemCount={slices.length}
        densityTier={densityTier}
      >
        <ul
          role="list"
          className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {slices.map((slice) => {
            const isWinner = !isSpinning && winningItemId === slice.item.id;
            return (
              <li
                key={slice.item.id}
                className={`flex items-center justify-between gap-2 rounded px-2 py-1 text-xs transition-colors duration-150 ${
                  isWinner
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <svg
                    width="9"
                    height="9"
                    viewBox="0 0 10 10"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <rect
                      width="10"
                      height="10"
                      rx="2"
                      className={slice.fillClass}
                    />
                  </svg>
                  <span className="truncate font-medium">
                    {slice.item.label}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {formatWeight(slice.weight)}
                  </span>
                  <span className="w-11 text-right text-zinc-600 dark:text-zinc-300">
                    {slice.sweepAngle.toFixed(1)}°
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </CollapsibleOddsSection>
    </div>
  );
}
