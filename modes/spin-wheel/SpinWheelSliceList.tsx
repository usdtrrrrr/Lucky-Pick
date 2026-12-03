// modes/spin-wheel/SpinWheelSliceList.tsx — Collapsible wheel slice list driven by density tier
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
    <div className="p-3 sm:px-5">
      <CollapsibleOddsSection
        title="Wheel slices"
        itemCount={slices.length}
        densityTier={densityTier}
      >
        <div className="mb-1.5 flex items-center justify-between px-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <span>Slice</span>
          <div className="flex items-center gap-6">
            <span className="w-16 text-right">Weight</span>
            <span className="w-16 text-right">Angle</span>
          </div>
        </div>

        <ul
          role="list"
          className="divide-y divide-zinc-200 dark:divide-zinc-800"
        >
          {slices.map((slice) => {
            const isWinner = !isSpinning && winningItemId === slice.item.id;
            return (
              <li
                key={slice.item.id}
                className={`flex items-center justify-between gap-4 rounded px-2 py-1.5 text-sm transition-colors duration-150 ${
                  isWinner
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <svg
                    width="10"
                    height="10"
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

                <div className="flex items-center gap-6 shrink-0 font-mono text-xs tabular-nums">
                  <span className="w-16 text-right text-zinc-600 dark:text-zinc-300">
                    {formatWeight(slice.weight)}
                  </span>
                  <span className="w-16 text-right text-zinc-500 dark:text-zinc-400">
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
