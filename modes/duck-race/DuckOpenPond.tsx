// modes/duck-race/DuckOpenPond.tsx — Unified open-pond stage with camera tracking, oversized swimming ducks, non-overlapping name tags, and minimap
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { useElementSize } from "@/hooks";
import type { ArtDetailLevel } from "@/types";
import { DuckIllustration } from "./DuckIllustration";
import { DuckOpenPondBackdrop } from "./DuckOpenPondBackdrop";
import { DuckOpenPondMinimap } from "./DuckOpenPondMinimap";
import {
  computeOpenPondCameraWindow,
  computeOpenPondDuckSize,
  placeNonOverlappingNameTags,
  projectDuckToViewport,
  type PositionedDuckInput,
} from "./duck-open-pond.logic";
import type { DuckLane } from "./duck-race.logic";
import type { CountdownStepValue } from "./duck-race-pacing";
import type { DuckRacePhase } from "./useDuckRace";

interface DuckOpenPondProps {
  lanes: DuckLane[];
  positionsByItemId: Record<string, number>;
  yByItemId: Record<string, number>;
  speedsByItemId: Record<string, number>;
  bumpingByItemId: Record<string, boolean>;
  elapsedMs: number;
  leaderId: string | null;
  phase: DuckRacePhase;
  countdown: CountdownStepValue | null;
  isSlowMotion: boolean;
  isPhotoFinish: boolean;
  winningItemId: string | null;
  detail: ArtDetailLevel;
  prefersReducedMotion: boolean;
}

export function DuckOpenPond({
  lanes,
  positionsByItemId,
  yByItemId,
  speedsByItemId,
  bumpingByItemId,
  elapsedMs,
  leaderId,
  phase,
  countdown,
  isSlowMotion,
  isPhotoFinish,
  winningItemId,
  detail,
  prefersReducedMotion,
}: DuckOpenPondProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>(760, 360);
  const safeW = Math.max(320, width);
  const safeH = Math.max(240, height);

  const duckSize = useMemo(
    () => computeOpenPondDuckSize(lanes.length),
    [lanes.length]
  );

  const leaderProgress = useMemo(() => {
    if (leaderId && typeof positionsByItemId[leaderId] === "number") {
      return positionsByItemId[leaderId];
    }
    let best = 0;
    for (const lane of lanes) {
      const p = positionsByItemId[lane.item.id] ?? 0;
      if (p > best) best = p;
    }
    return best;
  }, [lanes, leaderId, positionsByItemId]);

  const camera = useMemo(
    () => computeOpenPondCameraWindow(leaderProgress, prefersReducedMotion),
    [leaderProgress, prefersReducedMotion]
  );

  const { visibleDucks, placedTags } = useMemo(() => {
    const positioned: Array<PositionedDuckInput & { speed: number; isBumping: boolean }> = [];
    for (const lane of lanes) {
      const progress = positionsByItemId[lane.item.id] ?? 0;
      const yFrac = yByItemId[lane.item.id] ?? 0.5;
      const proj = projectDuckToViewport(progress, yFrac, camera, safeW, safeH, duckSize);
      if (!proj.isVisible) continue;
      positioned.push({
        id: lane.item.id,
        label: lane.item.label,
        laneNumber: lane.laneNumber,
        progress,
        xPx: proj.xPx,
        yPx: proj.yPx,
        isLeader: phase === "racing" && leaderId === lane.item.id,
        isWinner:
          (phase === "finished" || phase === "photo-finish" || phase === "reveal-beat") &&
          winningItemId === lane.item.id,
        speed: speedsByItemId[lane.item.id] ?? 0.8,
        isBumping: Boolean(bumpingByItemId[lane.item.id]),
      });
    }

    const tags = placeNonOverlappingNameTags(positioned, safeW, safeH, duckSize);
    return { visibleDucks: positioned, placedTags: tags };
  }, [bumpingByItemId, camera, duckSize, lanes, leaderId, phase, positionsByItemId, safeH, safeW, speedsByItemId, winningItemId, yByItemId]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {/* Main Open Pond Canvas */}
      <div
        ref={ref}
        className="relative min-h-[280px] flex-1 overflow-hidden rounded-2xl border-4 border-emerald-700/70 bg-gradient-to-b from-sky-400/90 via-cyan-500/85 to-sky-600/90 shadow-inner dark:border-emerald-900 dark:from-sky-900/90 dark:via-cyan-950/90 dark:to-slate-950"
      >
        <motion.div
          animate={{
            scale: isPhotoFinish && !prefersReducedMotion ? 1.1 : 1,
          }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-full w-full origin-right will-change-transform"
        >
          <DuckOpenPondBackdrop
            camera={camera}
            elapsedMs={elapsedMs}
            phase={phase}
            isSlowMotion={isSlowMotion}
            isPhotoFinish={isPhotoFinish}
            prefersReducedMotion={prefersReducedMotion}
          />

          {/* Swimming Ducks Layer */}
          <div className="pointer-events-none absolute inset-0 z-20">
            {visibleDucks.map((duck) => {
              const bobOffset =
                phase === "racing" && !prefersReducedMotion
                  ? Math.sin(elapsedMs * 0.012 * Math.max(0.7, duck.speed) + duck.laneNumber) * 2.5
                  : 0;
              const isSurging = phase === "racing" && duck.speed > 1.75;

              return (
                <div
                  key={duck.id}
                  style={{
                    transform: `translate3d(${(duck.xPx - duckSize.width * 0.5).toFixed(1)}px, ${(duck.yPx - duckSize.height * 0.5 + bobOffset).toFixed(1)}px, 0)`,
                  }}
                  className={`absolute top-0 left-0 will-change-transform ${
                    duck.isWinner ? "z-30" : duck.isLeader ? "z-20" : "z-10"
                  }`}
                >
                  <DuckIllustration
                    seedId={duck.id}
                    numberBadge={duck.laneNumber}
                    detail={detail}
                    isRacing={phase === "racing"}
                    isLeader={duck.isLeader}
                    isWinner={duck.isWinner}
                    speed={duck.speed}
                    isSurging={isSurging}
                    isBumping={duck.isBumping}
                    width={duckSize.width}
                    height={duckSize.height}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              );
            })}
          </div>

          {/* Non-overlapping Greedy Name Tags Layer */}
          <div className="pointer-events-none absolute inset-0 z-30">
            {placedTags.map((tag) => (
              <span
                key={`tag-${tag.id}`}
                style={{
                  left: `${tag.x.toFixed(1)}px`,
                  top: `${tag.y.toFixed(1)}px`,
                  maxWidth: `${tag.width}px`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 truncate rounded-md px-1.5 py-0.5 text-[10px] font-bold leading-none shadow-sm ${
                  tag.isWinner
                    ? "border border-amber-300 bg-emerald-600 text-white ring-2 ring-amber-400/70"
                    : tag.isLeader
                      ? "border border-amber-600 bg-amber-400 text-zinc-950"
                      : "border border-zinc-300/80 bg-white/90 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-100"
                }`}
              >
                {tag.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* 3-2-1-GO Countdown Overlay */}
        <AnimatePresence>
          {phase === "countdown" && countdown !== null ? (
            <motion.div
              key={`pond-countdown-${countdown}`}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.15 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-zinc-950/25 backdrop-blur-[1px]"
            >
              <span
                className={`flex h-20 w-20 items-center justify-center rounded-full border-2 font-mono font-bold tabular-nums shadow-lg ${
                  countdown === "GO"
                    ? "border-amber-300 bg-emerald-500 text-2xl tracking-wider text-zinc-950"
                    : "border-amber-400/70 bg-zinc-950/90 text-4xl text-amber-300"
                }`}
              >
                {countdown === "GO" ? "GO!" : countdown}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Bottom Course Minimap */}
      <DuckOpenPondMinimap
        lanes={lanes}
        positionsByItemId={positionsByItemId}
        yByItemId={yByItemId}
        camera={camera}
        leaderId={leaderId}
        winningItemId={winningItemId}
      />
    </div>
  );
}
