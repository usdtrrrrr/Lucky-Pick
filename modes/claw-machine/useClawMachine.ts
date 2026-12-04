// modes/claw-machine/useClawMachine.ts — Client animation timeline and state hook for Claw Machine
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  prongsOpen: boolean;
  grabbedItemId: string | null;
  didSlipRound: boolean;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  startGrab: () => void;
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
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<ClawPhase>("ready");
  const [activePlan, setActivePlan] = useState<ClawMachinePlan | null>(null);
  const [clawXPercent, setClawXPercent] = useState(CHUTE_X_PERCENT);
  const [cableDropPx, setCableDropPx] = useState(26);
  const [prongsOpen, setProngsOpen] = useState(true);
  const [grabbedItemId, setGrabbedItemId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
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

  const startGrab = useCallback(() => {
    const busy = phase !== "ready" && phase !== "won";
    if (pool.items.length < 2 || busy || isRecording) return;

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createClawPlan(pool, cabinetWidth, cabinetHeight);
    setActivePlan(plan);
    setLastResult(null);
    setGrabbedItemId(null);

    if (prefersReducedMotion) {
      setClawXPercent(CHUTE_X_PERCENT);
      setCableDropPx(26);
      setProngsOpen(true);
      setGrabbedItemId(plan.targetCapsule.item.id);
      setPhase("won");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    scheduleClawGrabSequence(plan, runId, {
      schedule,
      setPhase,
      setClawXPercent,
      setCableDropPx,
      setProngsOpen,
      setGrabbedItemId,
      setLastResult,
      onTick: () => onTickRef.current?.(),
      onPickComplete,
    });
  }, [
    cabinetHeight,
    cabinetWidth,
    clearTimers,
    isRecording,
    onPickComplete,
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
    prongsOpen,
    grabbedItemId,
    didSlipRound: activePlan?.didSlip ?? false,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    startGrab,
  };
}
