"use client";

import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { PoolItem } from "@/types";
import { getDuckItemWeight } from "./duck-race.logic";

interface DuckRaceOddsListProps {
  items: PoolItem[];
  laneItemIds: Set<string>;
  probabilitiesByItemId: Record<string, number>;
  isFinished: boolean;
  winningItemId: string | null;
  wasSampled: boolean;
}

export function DuckRaceOddsList({
  items,
  laneItemIds,
  probabilitiesByItemId,
  isFinished,
  winningItemId,
  wasSampled,
}: DuckRaceOddsListProps) {
  return (
    <div className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between px-5 py-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <span>
          Pool ducks &amp; race odds
          {wasSampled ? " (12 weighted-sampled lanes active)" : ""}
        </span>
        <div className="flex items-center gap-6">
          <span className="w-16 text-right">Weight</span>
          <span className="w-16 text-right">Odds</span>
        </div>
      </div>

      <ul
        role="list"
        className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800"
      >
        {items.map((item) => {
          const isWinner = isFinished && winningItemId === item.id;
          const inLane = laneItemIds.has(item.id);
          const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;

          return (
            <li
              key={item.id}
              className={`flex items-center justify-between gap-4 px-5 py-2.5 text-sm transition-colors duration-150 ${
                isWinner
                  ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                  : "text-zinc-800 dark:text-zinc-200"
              }`}
            >
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="truncate font-medium">{item.label}</span>
                {wasSampled && inLane ? (
                  <span className="text-[11px] font-medium text-emerald-700 shrink-0 dark:text-emerald-400">
                    In heat
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-6 shrink-0 font-mono text-xs tabular-nums">
                <span className="w-16 text-right text-zinc-600 dark:text-zinc-300">
                  {formatWeight(getDuckItemWeight(item))}
                </span>
                <span className="w-16 text-right text-zinc-500 dark:text-zinc-400">
                  {odds.toFixed(1)}%
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
