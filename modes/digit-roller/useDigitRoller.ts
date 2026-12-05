// modes/digit-roller/useDigitRoller.ts — Paced split-flap number roller hook with drama scaling and Skip
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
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
import {
  scheduleDigitRollTimeline,
  type DigitRollerPhase,
} from "./digit-roller-timeline";

export type { DigitRollerPhase };

export interface UseDigitRollerOptions extends ModeRendererProps {
  onTick?: () => void;
  periodicTicks?: boolean;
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
  skipRoll: () => void;
  resetSession: () => void;
}

export function useDigitRoller({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
  periodicTicks = true,
}: UseDigitRollerOptions): UseDigitRollerResult {
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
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
  const activePlanRef = useRef<DigitRollPlan | null>(null);
  const onTickRef = useRef(onTick);
  const onPickCompleteRef = useRef(onPickComplete);

  useEffect(() => {
    onTickRef.current = onTick;
    onPickCompleteRef.current = onPickComplete;
  }, [onPickComplete, onTick]);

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
      activePlanRef.current = null;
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

  const finalizeRoll = useCallback(
    (plan: DigitRollPlan) => {
      runIdRef.current += 1;
      clearTimers();
      activePlanRef.current = null;
      const winner = plan.result.selectedItems[0];
      setLockedCount(plan.slots.length);
      setPhase("settled");
      setLastResult(plan.result);
      if (winner) recordDrawnId(winner.id);
      void onPickCompleteRef.current(plan.result);
    },
    [clearTimers, recordDrawnId]
  );

  const skipRoll = useCallback(() => {
    const plan = activePlanRef.current;
    if (!plan) return;
    finalizeRoll(plan);
  }, [finalizeRoll]);

  const resetSession = useCallback(() => {
    runIdRef.current += 1;
    activePlanRef.current = null;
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
      phase === "beat" ||
      isRecording
    ) {
      return;
    }

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createDigitRollPlan(
      pool,
      remainingItems,
      undefined,
      dramaLevel,
      prefersReducedMotion
    );
    activePlanRef.current = plan;
    setActivePlan(plan);
    setLockedCount(0);
    setLastResult(null);

    if (plan.totalDurationMs <= 0 || plan.slots.length === 0) {
      finalizeRoll(plan);
      return;
    }

    scheduleDigitRollTimeline({
      plan,
      runId,
      runIdRef,
      timersRef,
      intervalRef,
      periodicTicks,
      onTick: () => onTickRef.current?.(),
      setPhase,
      setLockedCount,
      setLastResult: (res) => {
        activePlanRef.current = null;
        setLastResult(res);
      },
      recordDrawnId,
      onPickComplete: (res) => onPickCompleteRef.current(res),
    });
  }, [
    clearTimers,
    dramaLevel,
    finalizeRoll,
    isEligible,
    isExhausted,
    isRecording,
    periodicTicks,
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
    skipRoll,
    resetSession,
  };
}
