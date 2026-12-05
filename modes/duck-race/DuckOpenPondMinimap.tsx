// modes/duck-race/DuckOpenPondMinimap.tsx — Full-course bottom minimap with colored duck dots and smoothed camera window
"use client";

import type { DuckLane } from "./duck-race.logic";
import {
  progressToCourseFrac,
  type CameraWindow,
} from "./duck-open-pond.logic";

interface DuckOpenPondMinimapProps {
  lanes: DuckLane[];
  positionsByItemId: Record<string, number>;
  yByItemId: Record<string, number>;
  camera: CameraWindow;
  leaderId: string | null;
  winningItemId: string | null;
}

export function DuckOpenPondMinimap({
  lanes,
  positionsByItemId,
  yByItemId,
  camera,
  leaderId,
  winningItemId,
}: DuckOpenPondMinimapProps) {
  const camLeftPct = camera.camStart * 100;
  const camWidthPct = camera.viewSpan * 100;

  return (
    <div
      aria-label="Full course pond minimap"
      className="relative h-9 w-full shrink-0 overflow-hidden rounded-lg border border-sky-300/70 bg-gradient-to-r from-sky-900/90 via-cyan-900/85 to-sky-900/90 shadow-inner dark:border-sky-700/60"
    >
      {/* Start & finish markers */}
      <span
        aria-hidden="true"
        style={{ left: `${progressToCourseFrac(0) * 100}%` }}
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-amber-400/70"
      />
      <span
        aria-hidden="true"
        style={{ left: `${progressToCourseFrac(1) * 100}%` }}
        className="pointer-events-none absolute inset-y-0 w-1 bg-[repeating-linear-gradient(180deg,#ffffff_0_3px,#09090b_3px_6px)]"
      />

      {/* Camera viewport window indicator */}
      <div
        aria-hidden="true"
        style={{
          left: `${camLeftPct}%`,
          width: `${camWidthPct}%`,
        }}
        className="pointer-events-none absolute inset-y-0.5 rounded border border-amber-300/80 bg-white/10 transition-[left] duration-75"
      />

      {/* All duck dots */}
      {lanes.map((lane) => {
        const progress = positionsByItemId[lane.item.id] ?? 0;
        const yFrac = yByItemId[lane.item.id] ?? 0.5;
        const leftPct = progressToCourseFrac(progress) * 100;
        const topPct = 15 + yFrac * 70;
        const isWinner = winningItemId === lane.item.id;
        const isLeader = leaderId === lane.item.id;

        return (
          <span
            key={lane.item.id}
            title={lane.item.label}
            style={{
              left: `${leftPct.toFixed(2)}%`,
              top: `${topPct.toFixed(1)}%`,
              backgroundColor: lane.accentHex,
            }}
            className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
              isWinner || isLeader
                ? "z-20 h-2.5 w-2.5 ring-2 ring-amber-300"
                : "z-10 h-1.5 w-1.5 opacity-90"
            }`}
          />
        );
      })}
    </div>
  );
}
