// modes/duck-race/DuckTopThreePodium.tsx — Victory podium with ribbons for the top 3 finishing ducks
"use client";

import type { DuckLane } from "./duck-race.logic";
import { DuckIllustration } from "./DuckIllustration";

interface DuckTopThreePodiumProps {
  rankings: DuckLane[];
}

export function DuckTopThreePodium({ rankings }: DuckTopThreePodiumProps) {
  const top3 = rankings.slice(0, 3);
  if (top3.length < 2) return null;

  const order = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : [top3[1], top3[0]];
  const ranks = top3.length >= 3 ? [2, 1, 3] : [2, 1];

  return (
    <div
      aria-label="Top 3 race podium"
      className="flex items-end justify-center gap-3 rounded-xl border border-amber-300/60 bg-gradient-to-b from-sky-50 to-white px-4 pt-3 pb-2 dark:border-amber-700/40 dark:from-sky-950/30 dark:to-zinc-900"
    >
      {order.map((lane, i) => {
        const place = ranks[i];
        const blockHeight = place === 1 ? "h-12" : place === 2 ? "h-9" : "h-7";
        const ribbonColor =
          place === 1
            ? "bg-amber-400 text-zinc-950 border-amber-500"
            : place === 2
              ? "bg-zinc-200 text-zinc-900 border-zinc-400"
              : "bg-amber-700 text-amber-50 border-amber-800";

        return (
          <div key={lane.item.id} className="flex w-24 flex-col items-center text-center">
            <DuckIllustration
              seedId={lane.item.id}
              detail="full"
              isWinner={place === 1}
              width={52}
              height={40}
            />
            <p className="mt-0.5 w-full truncate text-[11px] font-semibold text-zinc-900 dark:text-zinc-100">
              {lane.item.label}
            </p>
            <div
              className={`mt-1 flex w-full items-center justify-center rounded-t-md border-t border-x font-mono text-xs font-bold tabular-nums shadow-xs ${blockHeight} ${ribbonColor}`}
            >
              <span>#{place}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
