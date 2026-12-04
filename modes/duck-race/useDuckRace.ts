// modes/duck-race/useDuckRace.ts — Duck Race state machine running all pool items with countdown, slow-mo, and photo finish
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildDuckRaceLanes,
  computeDuckRaceProbabilities,
  type DuckRacePlan,
} from "./duck-race.logic";
import {
  scheduleDuckCountdown,
  type DuckRacePhase,
  type UseDuckRaceOptions,
  type UseDuckRaceResult,
} from "./duck-race-countdown";
import {
  createDuckRacePlan,
  evaluateRaceFrame,
  mapElapsedToRaceProgress,
  PHOTO_FINISH_MS,
} from "./duck-race-script";

export type { DuckRacePhase, UseDuckRaceOptions, UseDuckRaceResult };

export function useDuckRace({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseDuckRaceOptions): UseDuckRaceResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<DuckRacePhase>("ready");
  const [countdown, setCountdown] = useState<3 | 2 | 1 | null>(null);
  const [activePlan, setActivePlan] = useState<DuckRacePlan | null>(null);
  const [raceProgress, setRaceProgress] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const rafRef = useRef<number | null>(null);
  const timeoutIdsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const activeRunIdRef = useRef(0);
  const prevLeaderRef = useRef<string | null>(null);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeDuckRaceProbabilities(pool.items),
    [pool.items]
  );

  const previewLanes = useMemo(
    () => buildDuckRaceLanes(pool.items),
    [pool.items]
  );

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    timeoutIdsRef.current.forEach((id) => clearTimeout(id));
    timeoutIdsRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      activeRunIdRef.current += 1;
      clearTimers();
    };
  }, [clearTimers]);

  const scheduleTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = setTimeout(() => {
      timeoutIdsRef.current.delete(id);
      fn();
    }, delayMs);
    timeoutIdsRef.current.add(id);
  }, []);

  const beginRaceAnimation = useCallback(
    (plan: DuckRacePlan, runId: number) => {
      setPhase("racing");
      setCountdown(null);
      prevLeaderRef.current = null;
      const startTime = performance.now();

      const stepFrame = (now: number) => {
        if (activeRunIdRef.current !== runId) return;
        const progress = mapElapsedToRaceProgress(now - startTime);
        setRaceProgress(progress);

        const snapshot = evaluateRaceFrame(plan, progress);
        if (
          prevLeaderRef.current &&
          snapshot.leaderId !== prevLeaderRef.current
        ) {
          onTickRef.current?.();
        }
        prevLeaderRef.current = snapshot.leaderId;

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(stepFrame);
          return;
        }

        rafRef.current = null;
        setRaceProgress(1);
        setPhase("photo-finish");
        onTickRef.current?.();

        scheduleTimeout(() => {
          if (activeRunIdRef.current !== runId) return;
          setPhase("finished");
          setLastResult(plan.result);
          void onPickComplete(plan.result);
        }, PHOTO_FINISH_MS);
      };

      rafRef.current = window.requestAnimationFrame(stepFrame);
    },
    [onPickComplete, scheduleTimeout]
  );

  const startRace = useCallback(() => {
    const busy =
      phase === "countdown" || phase === "racing" || phase === "photo-finish";
    if (pool.items.length < 2 || isRecording || busy) return;

    clearTimers();
    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;

    const plan = createDuckRacePlan(pool);
    setActivePlan(plan);
    setLastResult(null);

    if (prefersReducedMotion) {
      setRaceProgress(1);
      setCountdown(null);
      setPhase("finished");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    setRaceProgress(0);
    setPhase("countdown");
    setCountdown(3);
    onTickRef.current?.();

    scheduleDuckCountdown(
      runId,
      (id) => activeRunIdRef.current === id,
      scheduleTimeout,
      (step) => {
        setCountdown(step);
        onTickRef.current?.();
      },
      () => beginRaceAnimation(plan, runId)
    );
  }, [
    beginRaceAnimation,
    clearTimers,
    isRecording,
    onPickComplete,
    phase,
    pool,
    prefersReducedMotion,
    scheduleTimeout,
  ]);

  useAutoRunTrigger(autoRunToken, startRace);

  const lanes = activePlan?.lanes ?? previewLanes;
  const frameSnapshot = useMemo(() => {
    if (activePlan) return evaluateRaceFrame(activePlan, raceProgress);
    const positionsByItemId = Object.fromEntries(
      lanes.map((l) => [l.item.id, 0])
    );
    return {
      positionsByItemId,
      rankings: lanes,
      leaderId: null,
      activeCommentary: null,
      isSlowMotion: false,
    };
  }, [activePlan, lanes, raceProgress]);

  return {
    phase,
    countdown,
    lanes,
    positionsByItemId: frameSnapshot.positionsByItemId,
    leaderId: frameSnapshot.leaderId,
    rankings: frameSnapshot.rankings,
    activeCommentary: frameSnapshot.activeCommentary,
    isSlowMotion: phase === "racing" && frameSnapshot.isSlowMotion,
    isPhotoFinish: phase === "photo-finish",
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    runnerUpItem: activePlan?.runnerUpItem ?? null,
    finishGapSeconds: activePlan?.finishGapSeconds ?? null,
    leadChangesCount: activePlan?.leadChangesCount ?? 0,
    prefersReducedMotion,
    startRace,
  };
}
