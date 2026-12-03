"use client";

import { AnimatePresence, motion } from "motion/react";
import type { TeamBucket } from "./team-splitter.logic";
import type { TeamSplitPhase } from "./useTeamSplitter";

interface TeamColumnsGridProps {
  teams: TeamBucket[];
  phase: TeamSplitPhase;
  prefersReducedMotion: boolean;
}

const BURST_BITS = [
  { id: "b1", x: -16, y: -12 },
  { id: "b2", x: 16, y: -14 },
  { id: "b3", x: 0, y: -18 },
];

export function TeamColumnsGrid({
  teams,
  phase,
  prefersReducedMotion,
}: TeamColumnsGridProps) {
  const isComplete = phase === "complete";
  const gridColsClass =
    teams.length === 2
      ? "sm:grid-cols-2"
      : teams.length === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className={`grid grid-cols-1 gap-3 ${gridColsClass}`}>
      {teams.map((team) => (
        <div
          key={team.teamNumber}
          className="relative flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div
            className="h-1 w-full"
            style={{ backgroundColor: team.accentHex }}
          />
          <div className="relative flex items-center justify-between border-b border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800">
            <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              {team.name}
            </span>
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {team.members.length}
            </span>

            {isComplete && !prefersReducedMotion
              ? BURST_BITS.map((bit) => (
                  <motion.span
                    key={`${team.teamNumber}-${bit.id}`}
                    initial={{ opacity: 0.9, scale: 0.4, x: 0, y: 0 }}
                    animate={{ opacity: 0, scale: 1.2, x: bit.x, y: bit.y }}
                    transition={{ duration: 0.65, ease: "easeOut" }}
                    style={{ backgroundColor: team.accentHex }}
                    className="pointer-events-none absolute right-5 top-3 h-2 w-2 rounded-full"
                  />
                ))
              : null}
          </div>

          <div className="min-h-[112px] p-2.5">
            {team.members.length === 0 ? (
              <p className="px-1.5 py-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
                Waiting for deal
              </p>
            ) : (
              <ul className="space-y-1.5" role="list">
                <AnimatePresence initial={false}>
                  {team.members.map((member) => (
                    <motion.li
                      key={member.id}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: -8, scale: 0.96 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="rounded-md border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100"
                    >
                      <span className="block truncate">{member.label}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
