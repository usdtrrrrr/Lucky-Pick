"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

export type TeamSplitPhase = "ready" | "dealing" | "suspense" | "complete";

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
}

const DEAL_INTERVAL_MS = 190;
const LAST_CARD_SUSPENSE_MS = 650;

export function useTeamSplitter({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseTeamSplitterOptions): UseTeamSplitterResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [teamCount, setTeamCountState] = useState(2);
  const [phase, setPhase] = useState<TeamSplitPhase>("ready");
  const [activePlan, setActivePlan] = useState<TeamSplitPlan | null>(null);
  const [dealtCount, setDealtCount] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runIdRef = useRef(0);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearTimer();
    };
  }, [clearTimer]);

  const setTeamCount = useCallback(
    (nextCount: number) => {
      if (phase === "dealing" || phase === "suspense") return;
      clearTimer();
      setActivePlan(null);
      setDealtCount(0);
      setLastResult(null);
      setPhase("ready");
      setTeamCountState(clampTeamCount(nextCount));
    },
    [clearTimer, phase]
  );

  const startSplit = useCallback(() => {
    if (
      pool.items.length < TEAM_SPLITTER_MIN_ITEMS ||
      phase === "dealing" ||
      phase === "suspense" ||
      isRecording
    ) {
      return;
    }

    clearTimer();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createTeamSplitPlan(pool, teamCount);
    setActivePlan(plan);
    setLastResult(null);

    if (prefersReducedMotion) {
      setDealtCount(plan.dealOrder.length);
      setPhase("complete");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    setDealtCount(0);
    setPhase("dealing");
    let dealt = 0;
    const total = plan.dealOrder.length;

    const dealNext = () => {
      if (runIdRef.current !== runId) return;
      dealt += 1;
      setDealtCount(dealt);
      onTickRef.current?.();

      if (dealt >= total) {
        setPhase("complete");
        setLastResult(plan.result);
        void onPickComplete(plan.result);
        return;
      }

      if (dealt === total - 1) {
        setPhase("suspense");
        timerRef.current = setTimeout(dealNext, LAST_CARD_SUSPENSE_MS);
        return;
      }

      timerRef.current = setTimeout(dealNext, DEAL_INTERVAL_MS);
    };

    timerRef.current = setTimeout(dealNext, 160);
  }, [clearTimer, isRecording, onPickComplete, phase, pool, prefersReducedMotion, teamCount]);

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
  };
}
