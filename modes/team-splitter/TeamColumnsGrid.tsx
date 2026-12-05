// modes/team-splitter/TeamColumnsGrid.tsx — Team tables with draped banners, mascot crests, dealt deck cards, and huddle glow
"use client";

import { AnimatePresence, motion } from "motion/react";
import { getArtDetailLevel } from "@/lib/art";
import type { DensityTier } from "@/types";
import type { TeamBucket } from "./team-splitter.logic";
import { TeamMascotCrest } from "./TeamMascotCrest";
import type { TeamSplitPhase } from "./team-splitter-pacing";

interface TeamColumnsGridProps {
  teams: TeamBucket[];
  phase: TeamSplitPhase;
  densityTier: DensityTier;
  dealtCount: number;
  totalCards: number;
  prefersReducedMotion: boolean;
}

export function TeamColumnsGrid({
  teams,
  phase,
  densityTier,
  dealtCount,
  totalCards,
  prefersReducedMotion,
}: TeamColumnsGridProps) {
  const isComplete = phase === "complete";
  const isDealing =
    phase === "dealing" ||
    phase === "suspense" ||
    phase === "final-cards" ||
    phase === "beat";
  const detail = getArtDetailLevel(densityTier);
  const isDenseChips = detail === "simple";
  const remainingDeck = Math.max(0, totalCards - dealtCount);
  const gridColsClass =
    teams.length === 2
      ? "sm:grid-cols-2"
      : teams.length === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className="space-y-3">
      {/* Dealt deck indicator during deal */}
      {isDealing && totalCards > 0 ? (
        <div className="mx-auto flex w-fit items-center gap-2.5 rounded-xl border border-rose-300/60 arcade-floor px-3 py-1.5 shadow-xs dark:border-amber-400/30">
          <div className="relative h-6 w-5" aria-hidden="true">
            <span className="absolute inset-0 translate-x-1 -translate-y-0.5 rounded border border-zinc-400 bg-indigo-900" />
            <span className="relative flex h-full w-full items-center justify-center rounded border border-amber-300 bg-indigo-950 font-mono text-[8px] font-bold text-amber-200">
              {remainingDeck}
            </span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
            Dealing cards ({dealtCount}/{totalCards})
          </span>
        </div>
      ) : null}

      <div className={`grid grid-cols-1 gap-3 ${gridColsClass}`}>
        {teams.map((team, tIdx) => {
          const arcX = tIdx % 2 === 0 ? -24 : 24;
          const arcRot = tIdx % 2 === 0 ? -5 : 5;

          return (
            <div
              key={team.teamNumber}
              className={`relative flex flex-col overflow-hidden rounded-xl border arcade-floor transition-shadow duration-300 ${
                isComplete
                  ? "border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.28)] ring-1 ring-amber-400/60"
                  : "border-rose-300/60 dark:border-amber-400/25"
              }`}
            >
              {/* Draped team banner header */}
              <div
                style={{ backgroundColor: team.accentHex }}
                className="relative flex items-center justify-between px-3 py-2 text-white shadow-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <TeamMascotCrest
                    seedId={`team-${team.teamNumber}-${team.name}`}
                    accentHex={team.accentHex}
                    sizePx={isDenseChips ? 24 : 30}
                  />
                  <span className="truncate text-xs font-extrabold tracking-tight drop-shadow-xs">
                    {team.name}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-zinc-950/35 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums">
                  {team.members.length}
                </span>
              </div>

              <div className={isDenseChips ? "min-h-[84px] p-2" : "min-h-[112px] p-2.5"}>
                {team.members.length === 0 ? (
                  <p className="px-1.5 py-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
                    Waiting for deal
                  </p>
                ) : isDenseChips ? (
                  <div className="flex flex-wrap gap-1">
                    {team.members.map((member, mIdx) => (
                      <span
                        key={member.id}
                        className="inline-flex max-w-full items-center gap-1 rounded border border-rose-200/80 bg-rose-50/75 px-1.5 py-0.5 text-[11px] font-medium text-zinc-900 dark:border-amber-400/20 dark:bg-[#0c0d1c]/70 dark:text-zinc-100"
                      >
                        <span className="font-mono text-[9px] font-bold text-zinc-500">
                          #{mIdx + 1}
                        </span>
                        <span className="truncate">{member.label}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <ul className="space-y-1.5" role="list">
                    <AnimatePresence initial={false}>
                      {team.members.map((member, mIdx) => (
                        <motion.li
                          key={member.id}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, x: arcX, y: -18, rotate: arcRot, scale: 0.88 }
                          }
                          animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="flex items-center gap-2 rounded-lg border border-rose-200/80 bg-rose-50/75 px-2.5 py-1.5 text-xs font-semibold text-zinc-900 shadow-2xs dark:border-amber-400/20 dark:bg-[#0c0d1c]/70 dark:text-zinc-100"
                        >
                          <span
                            style={{ backgroundColor: team.accentHex }}
                            className="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                          >
                            #{String(mIdx + 1).padStart(2, "0")}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{member.label}</span>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
