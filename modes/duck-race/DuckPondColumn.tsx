// modes/duck-race/DuckPondColumn.tsx — Single pond column with independent start gate, finish line, and swimming ducks
"use client";

import type { DuckLane } from "./duck-race.logic";
import type { DenseDuckLaneLayout } from "./duck-pond-layout";
import { DuckIllustration } from "./DuckIllustration";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckPondColumnProps {
  pondIndex: 0 | 1;
  lanes: DuckLane[];
  layout: DenseDuckLaneLayout;
  trackTravelPx: number;
  positionsByItemId: Record<string, number>;
  leaderId: string | null;
  phase: DuckRacePhase;
  winningItemId: string | null;
  prefersReducedMotion: boolean;
}

export function DuckPondColumn({
  pondIndex,
  lanes,
  layout,
  trackTravelPx,
  positionsByItemId,
  leaderId,
  phase,
  winningItemId,
  prefersReducedMotion,
}: DuckPondColumnProps) {
  return (
    <div
      data-pond-index={pondIndex}
      className="relative flex min-w-0 flex-col justify-center overflow-hidden rounded-lg border border-sky-200/80 bg-gradient-to-b from-sky-100/85 to-cyan-100/80 px-1.5 dark:border-sky-900/60 dark:from-sky-950/50 dark:to-cyan-950/45"
    >
      {/* Pond start gate */}
      <div
        aria-hidden="true"
        data-pond-start="true"
        className="pointer-events-none absolute inset-y-0 left-1.5 z-10 w-1 rounded-full bg-amber-500/75"
      />

      {/* Pond checkered finish line */}
      <div
        aria-hidden="true"
        data-pond-finish="true"
        className="pointer-events-none absolute inset-y-0 right-1.5 z-10 flex w-2 flex-col justify-between"
      >
        <span className="h-1.5 w-full rounded-t bg-amber-500" />
        <span className="flex-1 bg-[repeating-linear-gradient(180deg,#18181b_0_4px,#ffffff_4px_8px)] opacity-75 dark:bg-[repeating-linear-gradient(180deg,#f4f4f5_0_4px,#27272a_4px_8px)]" />
        <span className="h-1.5 w-full rounded-b bg-amber-500" />
      </div>

      <div
        style={{ gap: `${layout.gap}px`, height: `${layout.totalHeight}px` }}
        className="flex w-full flex-col"
      >
        {lanes.map((lane) => {
          const progress = positionsByItemId[lane.item.id] ?? 0;
          const isWinner =
            phase === "finished" && winningItemId === lane.item.id;
          const isLeader = phase === "racing" && leaderId === lane.item.id;
          const xPx = Math.max(0, progress * trackTravelPx);

          return (
            <div
              key={lane.item.id}
              data-lane-number={lane.laneNumber}
              style={{ height: `${layout.laneHeight}px` }}
              className={`relative flex w-full shrink-0 items-center overflow-hidden rounded-[2px] ${
                isWinner
                  ? "bg-emerald-200/85 ring-1 ring-emerald-500/60 dark:bg-emerald-900/65"
                  : isLeader
                    ? "bg-sky-200/80 dark:bg-sky-800/45"
                    : lane.laneNumber % 2 === 0
                      ? "bg-white/60 dark:bg-zinc-900/50"
                      : "bg-sky-100/55 dark:bg-sky-950/35"
              }`}
            >
              <div
                style={{
                  transform: `translate3d(${xPx.toFixed(1)}px, 0, 0)`,
                }}
                className="relative z-10 flex items-center will-change-transform"
              >
                <DuckIllustration
                  seedId={lane.item.id}
                  detail="simple"
                  isRacing={phase === "racing"}
                  isLeader={isLeader}
                  isWinner={isWinner}
                  width={layout.duckWidth}
                  height={layout.duckHeight}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
