// modes/gift-box/GiftBoxOddsList.tsx — Collapsible gift box prize pool and rarity tiers list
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
        <div className="mb-1.5 flex items-center justify-between px-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          <span>Prize</span>
          <div className="flex items-center gap-5">
            <span className="w-20 text-right">Tier</span>
            <span className="w-14 text-right">Weight</span>
            <span className="w-14 text-right">Share</span>
          </div>
        </div>

        <ul
          role="list"
          className="divide-y divide-zinc-200 dark:divide-zinc-800"
        >
          {items.map((item) => {
            const isPicked = isOpened && winningItemId === item.id;
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;
            const tier = tiersByItemId[item.id] ?? "Common";

            return (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-4 rounded px-2 py-1.5 text-sm transition-colors duration-150 ${
                  isPicked
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <span className="truncate font-medium">{item.label}</span>
                <div className="flex items-center gap-5 shrink-0 text-xs">
                  <span
                    className={`w-20 text-right font-medium ${TIER_TEXT_CLASSES[tier]}`}
                  >
                    {tier}
                  </span>
                  <span className="w-14 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
                    {formatWeight(getGiftBoxWeight(item))}
                  </span>
                  <span className="w-14 text-right font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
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
