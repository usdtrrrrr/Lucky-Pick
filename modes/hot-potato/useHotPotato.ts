// modes/hot-potato/useHotPotato.ts — Client state and accelerating pass timer for Hot Potato
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
}

const EXPLOSION_HOLD_MS = 720;

export function useHotPotato({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseHotPotatoOptions): UseHotPotatoResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<HotPotatoPhase>("ready");
  const [activePlan, setActivePlan] = useState<HotPotatoPlan | null>(null);
  const [activeSeatIndex, setActiveSeatIndex] = useState<number | null>(null);
  const [fuseRemaining, setFuseRemaining] = useState(1);
  const [passCount, setPassCount] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runIdRef = useRef(0);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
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

    const plan = createHotPotatoPlan(pool);
    setActivePlan(plan);
    setLastResult(null);

    if (prefersReducedMotion) {
      setActiveSeatIndex(plan.targetSeatIndex);
      setFuseRemaining(0);
      setPassCount(plan.passes.length);
      setPhase("exploded");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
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

      timeoutRef.current = setTimeout(() => {
        if (runIdRef.current !== runId) return;
        setPhase("exploding");
        timeoutRef.current = setTimeout(() => {
          if (runIdRef.current !== runId) return;
          setPhase("exploded");
          setLastResult(plan.result);
          void onPickComplete(plan.result);
        }, EXPLOSION_HOLD_MS);
      }, 220);
    };

    advanceStep();
  }, [clearTimer, isRecording, onPickComplete, phase, pool, prefersReducedMotion]);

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
  };
}
