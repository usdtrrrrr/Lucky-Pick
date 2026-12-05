// modes/team-splitter/useTeamSplitter.ts — Drama-scaled team dealing with dense-tier bursts, ~2.5s pause before final team cards, and Skip
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  clampTeamCount,
  createTeamSplitPlan,
  TEAM_COLORS,
  TEAM_SPLITTER_MIN_ITEMS,
  type TeamBucket,
  type TeamSplitPlan,
} from "./team-splitter.logic";
import {
  computeTeamSplitterPacingSchedule,
  type TeamSplitPhase,
} from "./team-splitter-pacing";

export type { TeamSplitPhase };

export interface UseTeamSplitterOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UseTeamSplitterResult {
  teamCount: number;
  setTeamCount: (count: number) => void;
  phase: TeamSplitPhase;
  teams: TeamBucket[];
  dealtCount: number;
  totalCards: number;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  startSplit: () => void;
  skipSplit: () => void;
}

export function useTeamSplitter({
  pool,
  isRecording,
  densityTier,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseTeamSplitterOptions): UseTeamSplitterResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { dramaLevel } = useDramaLevel();
  const [teamCount, setTeamCountState] = useState(2);
  const [phase, setPhase] = useState<TeamSplitPhase>("ready");
  const [activePlan, setActivePlan] = useState<TeamSplitPlan | null>(null);
  const [dealtCount, setDealtCount] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const pendingPlanRef = useRef<TeamSplitPlan | null>(null);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearTimers();
      pendingPlanRef.current = null;
    };
  }, [clearTimers]);

  const schedule = useCallback(
    (fn: () => void, delayMs: number, runId: number) => {
      const id = setTimeout(() => {
        timersRef.current.delete(id);
        if (runIdRef.current !== runId) return;
        fn();
      }, delayMs);
      timersRef.current.add(id);
    },
    []
  );

  const isBusyPhase =
    phase === "dealing" ||
    phase === "suspense" ||
    phase === "final-cards" ||
    phase === "beat";

  const finalizeSplit = useCallback(
    (plan: TeamSplitPlan) => {
      pendingPlanRef.current = null;
      setDealtCount(plan.dealOrder.length);
      setPhase("complete");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
    },
    [onPickComplete]
  );

  const skipSplit = useCallback(() => {
    const plan = pendingPlanRef.current;
    if (!plan || !isBusyPhase) return;
    runIdRef.current += 1;
    clearTimers();
    finalizeSplit(plan);
  }, [clearTimers, finalizeSplit, isBusyPhase]);

  const setTeamCount = useCallback(
    (nextCount: number) => {
      if (isBusyPhase) return;
      clearTimers();
      pendingPlanRef.current = null;
      setActivePlan(null);
      setDealtCount(0);
      setLastResult(null);
      setPhase("ready");
      setTeamCountState(clampTeamCount(nextCount));
    },
    [clearTimers, isBusyPhase]
  );

  const startSplit = useCallback(() => {
    if (
      pool.items.length < TEAM_SPLITTER_MIN_ITEMS ||
      isBusyPhase ||
      isRecording
    ) {
      return;
    }

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createTeamSplitPlan(pool, teamCount);
    const pacing = computeTeamSplitterPacingSchedule(
      plan.dealOrder.length,
      plan.teamCount,
      densityTier,
      dramaLevel,
      prefersReducedMotion
    );

    pendingPlanRef.current = plan;
    setActivePlan(plan);
    setLastResult(null);

    if (pacing.totalMs <= 0) {
      finalizeSplit(plan);
      return;
    }

    setDealtCount(0);
    setPhase("dealing");

    for (const event of pacing.events) {
      schedule(
        () => {
          setDealtCount(event.cardIndex + 1);
          onTickRef.current?.();
        },
        event.atMs,
        runId
      );
    }

    schedule(() => setPhase("suspense"), pacing.pauseStartMs, runId);
    schedule(() => setPhase("final-cards"), pacing.pauseEndMs, runId);
    schedule(() => setPhase("beat"), pacing.beatStartMs, runId);
    schedule(() => finalizeSplit(plan), pacing.totalMs, runId);
  }, [
    clearTimers,
    densityTier,
    dramaLevel,
    finalizeSplit,
    isBusyPhase,
    isRecording,
    pool,
    prefersReducedMotion,
    schedule,
    teamCount,
  ]);

  useAutoRunTrigger(autoRunToken, startSplit);

  const teams = useMemo<TeamBucket[]>(() => {
    if (!activePlan) {
      return Array.from({ length: teamCount }, (_, teamIndex) => ({
        teamIndex,
        teamNumber: teamIndex + 1,
        name: `Team ${teamIndex + 1}`,
        accentHex: TEAM_COLORS[teamIndex % TEAM_COLORS.length],
        members: [],
      }));
    }

    const buckets: TeamBucket[] = activePlan.teams.map((team) => ({
      ...team,
      members: [],
    }));
    for (let i = 0; i < Math.min(dealtCount, activePlan.dealOrder.length); i++) {
      const step = activePlan.dealOrder[i];
      buckets[step.teamIndex].members.push(step.item);
    }
    return buckets;
  }, [activePlan, dealtCount, teamCount]);

  return {
    teamCount,
    setTeamCount,
    phase,
    teams,
    dealtCount,
    totalCards: activePlan?.dealOrder.length ?? pool.items.length,
    lastResult,
    prefersReducedMotion,
    startSplit,
    skipSplit,
  };
}
