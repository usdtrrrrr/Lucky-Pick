// modes/duck-race/useDuckRace.ts — Paced open-pond Duck Race hook with 2D routes, race clock, slow-mo, photo-finish freeze, and audio cues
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
  buildReadyDuckFrame,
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
import { createDuckRacePlan, evaluateRaceFrame } from "./duck-race-script";

export type { DuckRacePhase, UseDuckRaceOptions, UseDuckRaceResult };

export function useDuckRace({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
  onQuack,
  onSplash,
}: UseDuckRaceOptions): UseDuckRaceResult {
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
  const [phase, setPhase] = useState<DuckRacePhase>("ready");
  const [countdown, setCountdown] = useState<CountdownStepValue | null>(null);
  const [activePlan, setActivePlan] = useState<DuckRacePlan | null>(null);
  const [raceProgress, setRaceProgress] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const rafRef = useRef<number | null>(null);
  const timeoutIdsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const activeRunIdRef = useRef(0);
  const activePlanRef = useRef<DuckRacePlan | null>(null);
  const prevLeaderRef = useRef<string | null>(null);
  const lastAudioSplashRef = useRef(0);
  const callbacksRef = useRef({ onTick, onQuack, onSplash, onPickComplete });
  useEffect(() => {
    callbacksRef.current = { onTick, onQuack, onSplash, onPickComplete };
  }, [onPickComplete, onQuack, onSplash, onTick]);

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
      void callbacksRef.current.onPickComplete(plan.result);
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
      setElapsedMs(0);
      prevLeaderRef.current = null;
      lastAudioSplashRef.current = performance.now();
      callbacksRef.current.onSplash?.();
      callbacksRef.current.onQuack?.();
      const startTime = performance.now();

      const stepFrame = (now: number) => {
        if (activeRunIdRef.current !== runId) return;
        const currentElapsed = now - startTime;
        setElapsedMs(currentElapsed);
        const sample = sampleDuckRaceProgressAtElapsed(schedule, currentElapsed);
        setRaceProgress(sample.progress);

        const snapshot = evaluateRaceFrame(plan, sample.progress);
        if (prevLeaderRef.current && snapshot.leaderId !== prevLeaderRef.current) {
          callbacksRef.current.onTick?.();
          if (now - lastAudioSplashRef.current > 650) {
            lastAudioSplashRef.current = now;
            callbacksRef.current.onSplash?.();
          }
        } else if (
          now - lastAudioSplashRef.current > 1800 &&
          Object.values(snapshot.speedsByItemId).some((s) => s > 1.85)
        ) {
          lastAudioSplashRef.current = now;
          callbacksRef.current.onSplash?.();
        }
        prevLeaderRef.current = snapshot.leaderId;

        if (!sample.isComplete) {
          rafRef.current = window.requestAnimationFrame(stepFrame);
          return;
        }

        rafRef.current = null;
        setRaceProgress(1);
        setPhase("photo-finish");
        callbacksRef.current.onTick?.();
        callbacksRef.current.onQuack?.();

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
    const busy = phase === "countdown" || phase === "racing" || phase === "photo-finish" || phase === "reveal-beat";
    if (pool.items.length < 2 || isRecording || busy) return;

    clearTimers();
    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;

    const schedule = computeDuckRacePacingSchedule(dramaLevel, prefersReducedMotion);
    const plan = createDuckRacePlan(pool);
    activePlanRef.current = plan;
    setActivePlan(plan);
    setLastResult(null);
    setElapsedMs(0);

    if (schedule.totalMs <= 0) {
      finalizeRace(plan);
      return;
    }

    setRaceProgress(0);
    setPhase("countdown");
    setCountdown(3);
    callbacksRef.current.onTick?.();

    scheduleDuckCountdown(
      schedule,
      runId,
      (id) => activeRunIdRef.current === id,
      scheduleTimeout,
      (step) => {
        setCountdown(step);
        callbacksRef.current.onTick?.();
        if (step === "GO") callbacksRef.current.onQuack?.();
      },
      () => beginRaceAnimation(plan, schedule, runId)
    );
  }, [beginRaceAnimation, clearTimers, dramaLevel, finalizeRace, isRecording, phase, pool, prefersReducedMotion, scheduleTimeout]);

  useAutoRunTrigger(autoRunToken, startRace);

  const lanes = activePlan?.lanes ?? previewLanes;
  const frameSnapshot = useMemo(
    () => (activePlan ? evaluateRaceFrame(activePlan, raceProgress) : buildReadyDuckFrame(lanes)),
    [activePlan, lanes, raceProgress]
  );

  return {
    phase,
    countdown,
    lanes,
    positionsByItemId: frameSnapshot.positionsByItemId,
    yByItemId: frameSnapshot.yByItemId,
    speedsByItemId: frameSnapshot.speedsByItemId,
    bumpingByItemId: frameSnapshot.bumpingByItemId,
    elapsedMs,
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
