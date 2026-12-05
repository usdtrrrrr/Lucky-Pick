// modes/duck-race/useDuckRace.ts — Paced Duck Race hook with 3-2-1-GO, final-10% slow-mo, ~1.5s photo finish, beat, and Skip
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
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
  computeDuckRacePacingSchedule,
  sampleDuckRaceProgressAtElapsed,
  type CountdownStepValue,
  type DuckRacePacingSchedule,
} from "./duck-race-pacing";
import {
  createDuckRacePlan,
  evaluateRaceFrame,
} from "./duck-race-script";

export type { DuckRacePhase, UseDuckRaceOptions, UseDuckRaceResult };

export function useDuckRace({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseDuckRaceOptions): UseDuckRaceResult {
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
  const [phase, setPhase] = useState<DuckRacePhase>("ready");
  const [countdown, setCountdown] = useState<CountdownStepValue | null>(null);
  const [activePlan, setActivePlan] = useState<DuckRacePlan | null>(null);
  const [raceProgress, setRaceProgress] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const rafRef = useRef<number | null>(null);
  const timeoutIdsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const activeRunIdRef = useRef(0);
  const activePlanRef = useRef<DuckRacePlan | null>(null);
  const prevLeaderRef = useRef<string | null>(null);
  const onTickRef = useRef(onTick);
  const onPickCompleteRef = useRef(onPickComplete);

  useEffect(() => {
    onTickRef.current = onTick;
    onPickCompleteRef.current = onPickComplete;
  }, [onPickComplete, onTick]);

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
      activePlanRef.current = null;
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

  const finalizeRace = useCallback(
    (plan: DuckRacePlan) => {
      activeRunIdRef.current += 1;
      clearTimers();
      activePlanRef.current = null;
      setRaceProgress(1);
      setCountdown(null);
      setPhase("finished");
      setLastResult(plan.result);
      void onPickCompleteRef.current(plan.result);
    },
    [clearTimers]
  );

  const skipRace = useCallback(() => {
    const plan = activePlanRef.current;
    if (plan) finalizeRace(plan);
  }, [finalizeRace]);

  const beginRaceAnimation = useCallback(
    (plan: DuckRacePlan, schedule: DuckRacePacingSchedule, runId: number) => {
      setPhase("racing");
      setCountdown(null);
      prevLeaderRef.current = null;
      const startTime = performance.now();

      const stepFrame = (now: number) => {
        if (activeRunIdRef.current !== runId) return;
        const sample = sampleDuckRaceProgressAtElapsed(schedule, now - startTime);
        setRaceProgress(sample.progress);

        const snapshot = evaluateRaceFrame(plan, sample.progress);
        if (prevLeaderRef.current && snapshot.leaderId !== prevLeaderRef.current) {
          onTickRef.current?.();
        }
        prevLeaderRef.current = snapshot.leaderId;

        if (!sample.isComplete) {
          rafRef.current = window.requestAnimationFrame(stepFrame);
          return;
        }

        rafRef.current = null;
        setRaceProgress(1);
        setPhase("photo-finish");
        onTickRef.current?.();

        scheduleTimeout(() => {
          if (activeRunIdRef.current !== runId) return;
          if (schedule.revealBeatMs > 0) {
            setPhase("reveal-beat");
            scheduleTimeout(() => {
              if (activeRunIdRef.current === runId) finalizeRace(plan);
            }, schedule.revealBeatMs);
          } else {
            finalizeRace(plan);
          }
        }, schedule.photoFinishMs);
      };

      rafRef.current = window.requestAnimationFrame(stepFrame);
    },
    [finalizeRace, scheduleTimeout]
  );

  const startRace = useCallback(() => {
    const busy =
      phase === "countdown" ||
      phase === "racing" ||
      phase === "photo-finish" ||
      phase === "reveal-beat";
    if (pool.items.length < 2 || isRecording || busy) return;

    clearTimers();
    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;

    const schedule = computeDuckRacePacingSchedule(dramaLevel, prefersReducedMotion);
    const plan = createDuckRacePlan(pool);
    activePlanRef.current = plan;
    setActivePlan(plan);
    setLastResult(null);

    if (schedule.totalMs <= 0) {
      finalizeRace(plan);
      return;
    }

    setRaceProgress(0);
    setPhase("countdown");
    setCountdown(3);
    onTickRef.current?.();

    scheduleDuckCountdown(
      schedule,
      runId,
      (id) => activeRunIdRef.current === id,
      scheduleTimeout,
      (step) => {
        setCountdown(step);
        onTickRef.current?.();
      },
      () => beginRaceAnimation(plan, schedule, runId)
    );
  }, [
    beginRaceAnimation, clearTimers, dramaLevel, finalizeRace,
    isRecording, phase, pool, prefersReducedMotion, scheduleTimeout,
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
    isPhotoFinish: phase === "photo-finish" || phase === "reveal-beat",
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    runnerUpItem: activePlan?.runnerUpItem ?? null,
    finishGapSeconds: activePlan?.finishGapSeconds ?? null,
    leadChangesCount: activePlan?.leadChangesCount ?? 0,
    prefersReducedMotion,
    startRace,
    skipRace,
  };
}
