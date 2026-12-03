// modes/slot-machine/SlotMachineOddsList.tsx — Collapsible multi-column slot machine odds list
"use client";

import { CollapsibleOddsSection } from "@/components";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { DensityTier, PoolItem } from "@/types";
import { getSlotItemWeight } from "./slot-machine.logic";

interface SlotMachineOddsListProps {
  items: PoolItem[];
  probabilitiesByItemId: Record<string, number>;
  isRevealed: boolean;
  winningItemId: string | null;
  densityTier: DensityTier;
}

export function SlotMachineOddsList({
  items,
  probabilitiesByItemId,
  isRevealed,
  winningItemId,
  densityTier,
}: SlotMachineOddsListProps) {
  return (
    <div className="shrink-0 p-3 sm:px-5">
      <CollapsibleOddsSection
        title="Slot odds"
        itemCount={items.length}
        densityTier={densityTier}
      >
        <ul
          role="list"
          className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((item) => {
            const isPicked = isRevealed && winningItemId === item.id;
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
                    {formatWeight(getSlotItemWeight(item))}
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
