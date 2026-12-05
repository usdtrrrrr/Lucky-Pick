// modes/duck-race/DuckOpenPondBackdrop.tsx — Animated water ripples, grass banks, floating course buoys, finish arch, and race clock
"use client";

import { Camera } from "lucide-react";
import {
  progressToCourseFrac,
  type CameraWindow,
} from "./duck-open-pond.logic";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckOpenPondBackdropProps {
  camera: CameraWindow;
  elapsedMs: number;
  phase: DuckRacePhase;
  isSlowMotion: boolean;
  isPhotoFinish: boolean;
  prefersReducedMotion: boolean;
}

const COURSE_MARKERS = [
  { p: 0, label: "START", isFinish: false },
  { p: 0.25, label: "25%", isFinish: false },
  { p: 0.5, label: "50%", isFinish: false },
  { p: 0.75, label: "75%", isFinish: false },
  { p: 1, label: "FINISH", isFinish: true },
];

export function DuckOpenPondBackdrop({
  camera,
  elapsedMs,
  phase,
  isSlowMotion,
  isPhotoFinish,
  prefersReducedMotion,
}: DuckOpenPondBackdropProps) {
  const clockText = `${(elapsedMs / 1000).toFixed(2)}s`;

  return (
    <>
      {/* Top lush grass bank & reed border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-4 border-b-2 border-emerald-700/60 bg-gradient-to-b from-emerald-600 to-emerald-500 dark:border-emerald-900 dark:from-emerald-900 dark:to-emerald-800"
      />

      {/* Bottom lush grass bank */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3 border-t-2 border-emerald-700/60 bg-gradient-to-t from-emerald-600 to-emerald-500 dark:border-emerald-900 dark:from-emerald-900 dark:to-emerald-800"
      />

      {/* Gentle animated water wave bands */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-30 ${
          !prefersReducedMotion && phase === "racing" ? "animate-pulse" : ""
        }`}
        style={{
          backgroundImage:
            "repeating-linear-gradient(175deg, transparent 0px, transparent 22px, rgba(224,242,254,0.35) 23px, transparent 25px)",
        }}
      />

      {/* Projected buoys and checkered finish line */}
      {COURSE_MARKERS.map((marker) => {
        const courseX = progressToCourseFrac(marker.p);
        const viewXFrac = (courseX - camera.camStart) / camera.viewSpan;
        if (viewXFrac < -0.05 || viewXFrac > 1.05) return null;

        const leftPct = viewXFrac * 100;
        if (marker.isFinish) {
          return (
            <div
              key="finish-line"
              aria-hidden="true"
              style={{ left: `${leftPct}%` }}
              className="pointer-events-none absolute inset-y-3 z-10 flex w-3 -translate-x-1/2 flex-col items-center"
            >
              <span className="h-2.5 w-3 rounded-t-sm bg-rose-600 shadow-xs" />
              <span className="w-2.5 flex-1 bg-[repeating-linear-gradient(180deg,#18181b_0_6px,#ffffff_6px_12px)] opacity-85 shadow-sm" />
              <span className="h-2.5 w-3 rounded-b-sm bg-rose-600 shadow-xs" />
            </div>
          );
        }

        return (
          <div
            key={marker.label}
            aria-hidden="true"
            style={{ left: `${leftPct}%` }}
            className="pointer-events-none absolute inset-y-4 z-10 flex -translate-x-1/2 flex-col items-center justify-between"
          >
            <span className="rounded bg-amber-400/90 px-1 py-0.5 font-mono text-[9px] font-bold leading-none text-zinc-950 shadow-xs">
              {marker.label}
            </span>
            <span className="w-px flex-1 border-l border-dashed border-sky-200/45" />
            <span className="h-2.5 w-2.5 rounded-full border border-rose-700 bg-rose-500 shadow-xs" />
          </div>
        );
      })}

      {/* Race clock & live phase pill */}
      <div className="pointer-events-none absolute top-5 right-3 z-30 flex items-center gap-1.5">
        {isPhotoFinish ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-400 bg-zinc-950/85 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-300 shadow-sm">
            <Camera className="h-3 w-3" aria-hidden="true" />
            PHOTO FINISH
          </span>
        ) : isSlowMotion ? (
          <span className="rounded-md border border-amber-400 bg-amber-400/90 px-2 py-0.5 text-[10px] font-bold tracking-wide text-zinc-950 shadow-sm">
            SLOW-MO 0.35x
          </span>
        ) : null}

        <span className="rounded-md border border-sky-300/60 bg-zinc-950/80 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-sky-100 shadow-sm">
          {clockText}
        </span>
      </div>
    </>
  );
}
