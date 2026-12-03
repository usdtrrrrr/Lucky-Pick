"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult, PoolItem } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  createDigitRollPlan,
  getIdleSlotCount,
  getRemainingRangeItems,
  isRangePoolEligible,
  type DigitRollPlan,
} from "./digit-roller.logic";

export type DigitRollerPhase = "ready" | "rolling" | "suspense" | "settled";

export interface UseDigitRollerOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UseDigitRollerResult {
  isEligible: boolean;
  phase: DigitRollerPhase;
  noRepeats: boolean;
  setNoRepeats: (value: boolean) => void;
  drawnCount: number;
  remainingItems: PoolItem[];
  isExhausted: boolean;
  idleSlotCount: number;
  activePlan: DigitRollPlan | null;
  lockedCount: number;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  roll: () => void;
  resetSession: () => void;
}

export function useDigitRoller({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseDigitRollerOptions): UseDigitRollerResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isEligible = isRangePoolEligible(pool);
  const idleSlotCount = useMemo(() => getIdleSlotCount(pool), [pool]);

  const [noRepeats, setNoRepeats] = useState(false);
  const [drawnIdsByPoolId, setDrawnIdsByPoolId] = useState<
    Record<string, string[]>
  >({});
  const [phase, setPhase] = useState<DigitRollerPhase>("ready");
  const [activePlan, setActivePlan] = useState<DigitRollPlan | null>(null);
  const [lockedCount, setLockedCount] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const runIdRef = useRef(0);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearTimers();
    };
  }, [clearTimers]);

  const drawnIdsForPool = useMemo(
    () => drawnIdsByPoolId[pool.id] ?? [],
    [drawnIdsByPoolId, pool.id]
  );

  const remainingItems = useMemo(
    () =>
      noRepeats
        ? getRemainingRangeItems(pool.items, drawnIdsForPool)
        : pool.items,
    [drawnIdsForPool, noRepeats, pool.items]
  );

  const isExhausted = isEligible && noRepeats && remainingItems.length === 0;

  const recordDrawnId = useCallback(
    (itemId: string) => {
      setDrawnIdsByPoolId((prev) => {
        const current = prev[pool.id] ?? [];
        if (current.includes(itemId)) {
          return prev;
        }
        return { ...prev, [pool.id]: [...current, itemId] };
      });
    },
    [pool.id]
  );

  const resetSession = useCallback(() => {
    runIdRef.current += 1;
    clearTimers();
    setDrawnIdsByPoolId((prev) => ({ ...prev, [pool.id]: [] }));
    setPhase("ready");
    setActivePlan(null);
    setLockedCount(0);
    setLastResult(null);
  }, [clearTimers, pool.id]);

  const roll = useCallback(() => {
    if (
      !isEligible ||
      isExhausted ||
      phase === "rolling" ||
      phase === "suspense" ||
      isRecording
    ) {
      return;
    }

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createDigitRollPlan(pool, remainingItems);
    const winner = plan.result.selectedItems[0];
    setActivePlan(plan);
    setLockedCount(0);
    setLastResult(null);

    if (prefersReducedMotion || plan.slots.length === 0) {
      setLockedCount(plan.slots.length);
      setPhase("settled");
      setLastResult(plan.result);
      if (winner) recordDrawnId(winner.id);
      void onPickComplete(plan.result);
      return;
    }

    setPhase("rolling");
    onTickRef.current?.();
    intervalRef.current = setInterval(() => {
      if (runIdRef.current === runId) {
        onTickRef.current?.();
      }
    }, 130);

    const lastIndex = plan.slots.length - 1;
    plan.slots.forEach((slot, index) => {
      const timer = setTimeout(() => {
        timersRef.current.delete(timer);
        if (runIdRef.current !== runId) return;

        setLockedCount(index + 1);
        onTickRef.current?.();

        if (lastIndex >= 1 && index === lastIndex - 1) {
          if (intervalRef.current !== null) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setPhase("suspense");
        }

        if (index === lastIndex) {
          if (intervalRef.current !== null) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setPhase("settled");
          setLastResult(plan.result);
          if (winner) recordDrawnId(winner.id);
          void onPickComplete(plan.result);
        }
      }, slot.lockDelayMs);

      timersRef.current.add(timer);
    });
  }, [
    clearTimers,
    isEligible,
    isExhausted,
    isRecording,
    onPickComplete,
    phase,
    pool,
    prefersReducedMotion,
    recordDrawnId,
    remainingItems,
  ]);

  useAutoRunTrigger(autoRunToken, roll);

  return {
    isEligible,
    phase,
    noRepeats,
    setNoRepeats,
    drawnCount: drawnIdsForPool.length,
    remainingItems,
    isExhausted,
    idleSlotCount,
    activePlan,
    lockedCount,
    lastResult,
    prefersReducedMotion,
    roll,
    resetSession,
  };
}
