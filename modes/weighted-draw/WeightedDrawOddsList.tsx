// modes/weighted-draw/WeightedDrawOddsList.tsx — Collapsible multi-column pool odds list for weighted draw mode
"use client";

import { CollapsibleOddsSection } from "@/components";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { DensityTier, PoolItem } from "@/types";
import { getItemWeight } from "./weighted-draw.logic";

interface WeightedDrawOddsListProps {
  items: PoolItem[];
  probabilitiesByItemId: Record<string, number>;
  selectedIds: Set<string>;
  densityTier: DensityTier;
}

export function WeightedDrawOddsList({
  items,
  probabilitiesByItemId,
  selectedIds,
  densityTier,
}: WeightedDrawOddsListProps) {
  return (
    <div className="shrink-0 p-3 sm:px-5">
      <CollapsibleOddsSection
        title="Pool odds"
        itemCount={items.length}
        densityTier={densityTier}
      >
        <ul
          role="list"
          className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((item) => {
            const isPicked = selectedIds.has(item.id);
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;

            return (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded px-2 py-1 text-xs transition-colors duration-150 ${
                  isPicked
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <span className="truncate font-medium">{item.label}</span>
                <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {formatWeight(getItemWeight(item))}
                  </span>
                  <span className="w-11 text-right text-zinc-600 dark:text-zinc-300">
                    {odds.toFixed(1)}%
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
