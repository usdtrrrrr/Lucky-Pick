// modes/claw-machine/useClawMachine.ts — Paced Claw Machine hook with drama scaling, slip pause, and instant Skip
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  CHUTE_X_PERCENT,
  computeClawCapsulePile,
  computeClawProbabilities,
  createClawPlan,
  type ClawCapsule,
  type ClawMachinePlan,
} from "./claw-machine.logic";
import { computeClawPacingSchedule } from "./claw-pacing";
import { scheduleClawGrabSequence, type ClawPhase } from "./claw-timeline";

export type { ClawPhase };

export interface UseClawMachineOptions extends ModeRendererProps {
  cabinetWidth: number;
  cabinetHeight: number;
  onTick?: () => void;
}

export interface UseClawMachineResult {
  phase: ClawPhase;
  capsules: ClawCapsule[];
  clawXPercent: number;
  cableDropPx: number;
  moveDurationSec: number;
  prongsOpen: boolean;
  grabbedItemId: string | null;
  didSlipRound: boolean;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  startGrab: () => void;
  skipGrab: () => void;
}

export function useClawMachine({
  pool,
  isRecording,
  autoRunToken,
  cabinetWidth,
  cabinetHeight,
  onPickComplete,
  onTick,
}: UseClawMachineOptions): UseClawMachineResult {
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
  const [phase, setPhase] = useState<ClawPhase>("ready");
  const [activePlan, setActivePlan] = useState<ClawMachinePlan | null>(null);
  const [clawXPercent, setClawXPercent] = useState(CHUTE_X_PERCENT);
  const [cableDropPx, setCableDropPx] = useState(26);
  const [moveDurationSec, setMoveDurationSec] = useState(0.45);
  const [prongsOpen, setProngsOpen] = useState(true);
  const [grabbedItemId, setGrabbedItemId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const activePlanRef = useRef<ClawMachinePlan | null>(null);
  const onTickRef = useRef(onTick);
  const onPickCompleteRef = useRef(onPickComplete);

  useEffect(() => {
    onTickRef.current = onTick;
    onPickCompleteRef.current = onPickComplete;
  }, [onPickComplete, onTick]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      activePlanRef.current = null;
      clearTimers();
    };
  }, [clearTimers]);

  const schedule = useCallback((fn: () => void, delayMs: number, runId: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (runIdRef.current === runId) fn();
    }, delayMs);
    timersRef.current.add(id);
  }, []);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeClawProbabilities(pool.items),
    [pool.items]
  );

  const previewLayout = useMemo(
    () => computeClawCapsulePile(pool.items, cabinetWidth, cabinetHeight),
    [cabinetHeight, cabinetWidth, pool.items]
  );

  const finalizeGrab = useCallback(
    (plan: ClawMachinePlan) => {
      runIdRef.current += 1;
      clearTimers();
      activePlanRef.current = null;
      setMoveDurationSec(0.01);
      setClawXPercent(CHUTE_X_PERCENT);
      setCableDropPx(26);
      setProngsOpen(true);
      setGrabbedItemId(plan.targetCapsule.item.id);
      setPhase("won");
      setLastResult(plan.result);
      void onPickCompleteRef.current(plan.result);
    },
    [clearTimers]
  );

  const skipGrab = useCallback(() => {
    const plan = activePlanRef.current;
    if (plan) finalizeGrab(plan);
  }, [finalizeGrab]);

  const startGrab = useCallback(() => {
    const busy = phase !== "ready" && phase !== "won";
    if (pool.items.length < 2 || busy || isRecording) return;

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createClawPlan(pool, cabinetWidth, cabinetHeight);
    const pacing = computeClawPacingSchedule(
      plan.didSlip,
      dramaLevel,
      prefersReducedMotion
    );
    activePlanRef.current = plan;
    setActivePlan(plan);
    setLastResult(null);
    setGrabbedItemId(null);

    if (pacing.revealAtMs <= 0) {
      finalizeGrab(plan);
      return;
    }

    scheduleClawGrabSequence(plan, pacing, runId, {
      schedule,
      setPhase,
      setMoveDurationSec,
      setClawXPercent,
      setCableDropPx,
      setProngsOpen,
      setGrabbedItemId,
      onTick: () => onTickRef.current?.(),
      onFinalize: finalizeGrab,
    });
  }, [
    cabinetHeight,
    cabinetWidth,
    clearTimers,
    dramaLevel,
    finalizeGrab,
    isRecording,
    phase,
    pool,
    prefersReducedMotion,
    schedule,
  ]);

  useAutoRunTrigger(autoRunToken, startGrab);

  const capsules = activePlan?.capsules ?? previewLayout.capsules;

  return {
    phase,
    capsules,
    clawXPercent,
    cableDropPx,
    moveDurationSec,
    prongsOpen,
    grabbedItemId,
    didSlipRound: activePlan?.didSlip ?? false,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    startGrab,
    skipGrab,
  };
}
