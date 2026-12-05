// modes/hot-potato/useHotPotato.ts — Drama-paced Hot Potato hook with hidden fuse and instant Skip
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildHotPotatoSeats,
  computeHotPotatoProbabilities,
  createHotPotatoPlan,
  type HotPotatoPlan,
  type HotPotatoSeat,
} from "./hot-potato.logic";

export type HotPotatoPhase = "ready" | "passing" | "exploding" | "exploded";

export interface UseHotPotatoOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UseHotPotatoResult {
  phase: HotPotatoPhase;
  seats: HotPotatoSeat[];
  activeSeatIndex: number | null;
  fuseRemaining: number;
  passCount: number;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  startRound: () => void;
  skipRound: () => void;
}

export function useHotPotato({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseHotPotatoOptions): UseHotPotatoResult {
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
  const [phase, setPhase] = useState<HotPotatoPhase>("ready");
  const [activePlan, setActivePlan] = useState<HotPotatoPlan | null>(null);
  const [activeSeatIndex, setActiveSeatIndex] = useState<number | null>(null);
  const [fuseRemaining, setFuseRemaining] = useState(0.75);
  const [passCount, setPassCount] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runIdRef = useRef(0);
  const activePlanRef = useRef<HotPotatoPlan | null>(null);
  const onTickRef = useRef(onTick);
  const onPickCompleteRef = useRef(onPickComplete);

  useEffect(() => {
    onTickRef.current = onTick;
    onPickCompleteRef.current = onPickComplete;
  }, [onPickComplete, onTick]);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      activePlanRef.current = null;
      clearTimer();
    };
  }, [clearTimer]);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeHotPotatoProbabilities(pool.items),
    [pool.items]
  );

  const previewSeats = useMemo(
    () => buildHotPotatoSeats(pool.items),
    [pool.items]
  );

  const finalizeRound = useCallback(
    (plan: HotPotatoPlan) => {
      runIdRef.current += 1;
      clearTimer();
      activePlanRef.current = null;
      setActiveSeatIndex(plan.targetSeatIndex);
      setFuseRemaining(0);
      setPassCount(plan.passes.length);
      setPhase("exploded");
      setLastResult(plan.result);
      void onPickCompleteRef.current(plan.result);
    },
    [clearTimer]
  );

  const skipRound = useCallback(() => {
    const plan = activePlanRef.current;
    if (plan) finalizeRound(plan);
  }, [finalizeRound]);

  const startRound = useCallback(() => {
    if (
      pool.items.length < 2 ||
      phase === "passing" ||
      phase === "exploding" ||
      isRecording
    ) {
      return;
    }

    clearTimer();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createHotPotatoPlan(
      pool,
      undefined,
      dramaLevel,
      prefersReducedMotion
    );
    activePlanRef.current = plan;
    setActivePlan(plan);
    setLastResult(null);

    if (plan.totalDurationMs <= 0 || plan.passes.length === 0) {
      finalizeRound(plan);
      return;
    }

    setPhase("passing");
    let stepIdx = 0;

    const advanceStep = () => {
      if (runIdRef.current !== runId) return;
      const step = plan.passes[stepIdx];
      setActiveSeatIndex(step.seatIndex);
      setFuseRemaining(step.fuseRemaining);
      setPassCount(stepIdx + 1);
      onTickRef.current?.();

      if (stepIdx + 1 < plan.passes.length) {
        stepIdx += 1;
        timeoutRef.current = setTimeout(advanceStep, step.delayMs);
        return;
      }

      // Hold bomb on caught victim for preExplosionHoldMs, then silent explosionBeatMs before modal
      timeoutRef.current = setTimeout(() => {
        if (runIdRef.current !== runId) return;
        setPhase("exploding");
        timeoutRef.current = setTimeout(() => {
          if (runIdRef.current !== runId) return;
          finalizeRound(plan);
        }, plan.explosionBeatMs);
      }, plan.preExplosionHoldMs);
    };

    advanceStep();
  }, [
    clearTimer,
    dramaLevel,
    finalizeRound,
    isRecording,
    phase,
    pool,
    prefersReducedMotion,
  ]);

  useAutoRunTrigger(autoRunToken, startRound);

  const seats = activePlan?.seats ?? previewSeats;

  return {
    phase,
    seats,
    activeSeatIndex,
    fuseRemaining,
    passCount,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    startRound,
    skipRound,
  };
}
