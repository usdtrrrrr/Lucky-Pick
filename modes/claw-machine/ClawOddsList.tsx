// modes/claw-machine/ClawOddsList.tsx — Collapsible claw machine odds list driven by density tier
"use client";

import { CollapsibleOddsSection } from "@/components";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { DensityTier, PoolItem } from "@/types";
import { getClawItemWeight } from "./claw-machine.logic";

interface ClawOddsListProps {
  items: PoolItem[];
  activeCapsuleIds: Set<string>;
  probabilitiesByItemId: Record<string, number>;
  isWon: boolean;
  winningItemId: string | null;
  wasSampled: boolean;
  densityTier: DensityTier;
}

export function ClawOddsList({
  items,
  activeCapsuleIds,
  probabilitiesByItemId,
  isWon,
  winningItemId,
  wasSampled,
  densityTier,
}: ClawOddsListProps) {
  return (
    <div className="p-3 sm:px-5">
      <CollapsibleOddsSection
        title={
          wasSampled
            ? "Prize capsules & odds (15 sampled)"
            : "Prize capsules & grab odds"
        }
        itemCount={items.length}
        densityTier={densityTier}
      >
        <div className="mb-1.5 flex items-center justify-between px-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <span>Capsule</span>
          <div className="flex items-center gap-6">
            <span className="w-16 text-right">Weight</span>
            <span className="w-16 text-right">Odds</span>
          </div>
        </div>

        <ul
          role="list"
          className="divide-y divide-zinc-200 dark:divide-zinc-800"
        >
          {items.map((item) => {
            const isWinner = isWon && winningItemId === item.id;
            const inCabinet = activeCapsuleIds.has(item.id);
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;

            return (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-4 rounded px-2 py-1.5 text-sm transition-colors duration-150 ${
                  isWinner
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <div className="flex min-w-0 items-baseline gap-2">
                  <span className="truncate font-medium">{item.label}</span>
                  {wasSampled && inCabinet ? (
                    <span className="text-[11px] font-medium text-emerald-700 shrink-0 dark:text-emerald-400">
                      In cabinet
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-6 shrink-0 font-mono text-xs tabular-nums">
                  <span className="w-16 text-right text-zinc-600 dark:text-zinc-300">
                    {formatWeight(getClawItemWeight(item))}
                  </span>
                  <span className="w-16 text-right text-zinc-500 dark:text-zinc-400">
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
