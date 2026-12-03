// modes/gift-box/GiftBoxOddsList.tsx — Collapsible multi-column gift box prize pool and rarity tiers list
"use client";

import { CollapsibleOddsSection } from "@/components";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { DensityTier, PoolItem } from "@/types";
import {
  getGiftBoxWeight,
  type GiftBoxRarityTier,
} from "./gift-box.logic";

const TIER_TEXT_CLASSES: Record<GiftBoxRarityTier, string> = {
  Legendary: "text-amber-700 dark:text-amber-400",
  Epic: "text-emerald-700 dark:text-emerald-400",
  Rare: "text-sky-700 dark:text-sky-400",
  Common: "text-zinc-600 dark:text-zinc-400",
};

interface GiftBoxOddsListProps {
  items: PoolItem[];
  probabilitiesByItemId: Record<string, number>;
  tiersByItemId: Record<string, GiftBoxRarityTier>;
  isOpened: boolean;
  winningItemId: string | null;
  densityTier: DensityTier;
}

export function GiftBoxOddsList({
  items,
  probabilitiesByItemId,
  tiersByItemId,
  isOpened,
  winningItemId,
  densityTier,
}: GiftBoxOddsListProps) {
  return (
    <div className="shrink-0 p-3 sm:px-5">
      <CollapsibleOddsSection
        title="Prize pool & rarity tiers"
        itemCount={items.length}
        densityTier={densityTier}
      >
        <ul
          role="list"
          className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((item) => {
            const isPicked = isOpened && winningItemId === item.id;
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;
            const tier = tiersByItemId[item.id] ?? "Common";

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
                <div className="flex shrink-0 items-center gap-2 text-[11px]">
                  <span className={`font-medium ${TIER_TEXT_CLASSES[tier]}`}>
                    {tier}
                  </span>
                  <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {formatWeight(getGiftBoxWeight(item))}
                  </span>
                  <span className="w-10 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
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
