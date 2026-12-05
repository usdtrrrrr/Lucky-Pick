// modes/coin-dice/useCoinDice.ts — Drama-scaled 3D coin/die timeline (toss, bounces, long final wobble, silent beat) with Skip
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildCoinDiceFaces,
  computeCoinDiceProbabilities,
  createCoinDicePlan,
  getCoinDiceKind,
  isSupportedCoinDiceCount,
  type CoinDiceKind,
  type CoinDicePlan,
  type DieFaceSpec,
} from "./coin-dice.logic";
import {
  computeCoinDicePacingSchedule,
  type CoinDicePhase,
} from "./coin-dice-pacing";

export type { CoinDicePhase };

export interface CoinDicePhaseDurations {
  tossMs: number;
  bouncesMs: number;
  finalWobbleMs: number;
}

export interface UseCoinDiceOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UseCoinDiceResult {
  isSupported: boolean;
  kind: CoinDiceKind;
  phase: CoinDicePhase;
  faces: DieFaceSpec[];
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  phaseDurations: CoinDicePhaseDurations;
  winningFaceIndex: number | null;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  toss: () => void;
  skipToss: () => void;
}

export function useCoinDice({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseCoinDiceOptions): UseCoinDiceResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { dramaLevel } = useDramaLevel();
  const isSupported = isSupportedCoinDiceCount(pool.items.length);
  const kind = getCoinDiceKind(pool.items.length);

  const [phase, setPhase] = useState<CoinDicePhase>("ready");
  const [rotateX, setRotateX] = useState(kind === "coin" ? 0 : -14);
  const [rotateY, setRotateY] = useState(kind === "coin" ? 0 : 22);
  const [rotateZ, setRotateZ] = useState(0);
  const [phaseDurations, setPhaseDurations] = useState<CoinDicePhaseDurations>({
    tossMs: 1800,
    bouncesMs: 1400,
    finalWobbleMs: 2200,
  });
  const [winningFaceIndex, setWinningFaceIndex] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const pendingPlanRef = useRef<CoinDicePlan | null>(null);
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
      pendingPlanRef.current = null;
    };
  }, [clearTimers]);

  const schedule = useCallback(
    (fn: () => void, delayMs: number, runId: number) => {
      const id = setTimeout(() => {
        timersRef.current.delete(id);
        if (runIdRef.current !== runId) return;
        fn();
      }, delayMs);
      timersRef.current.add(id);
    },
    []
  );

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeCoinDiceProbabilities(pool.items),
    [pool.items]
  );

  const faces = useMemo(
    () => (isSupported ? buildCoinDiceFaces(pool.items) : []),
    [isSupported, pool.items]
  );

  const finalizeToss = useCallback(
    (plan: CoinDicePlan) => {
      pendingPlanRef.current = null;
      setRotateX(plan.targetRotateX);
      setRotateY(plan.targetRotateY);
      setRotateZ(0);
      setWinningFaceIndex(plan.winningFaceIndex);
      setPhase("settled");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
    },
    [onPickComplete]
  );

  const isBusy =
    phase === "tumbling" ||
    phase === "bouncing" ||
    phase === "wobbling" ||
    phase === "beat";

  const skipToss = useCallback(() => {
    const plan = pendingPlanRef.current;
    if (!plan || !isBusy) return;
    runIdRef.current += 1;
    clearTimers();
    finalizeToss(plan);
  }, [clearTimers, finalizeToss, isBusy]);

  const toss = useCallback(() => {
    if (!isSupported || isBusy || isRecording) {
      return;
    }

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createCoinDicePlan(pool, rotateX, rotateY);
    const pacing = computeCoinDicePacingSchedule(
      dramaLevel,
      prefersReducedMotion
    );
    setPhaseDurations({
      tossMs: pacing.tossMs,
      bouncesMs: pacing.bouncesMs,
      finalWobbleMs: pacing.finalWobbleMs,
    });

    pendingPlanRef.current = plan;
    setLastResult(null);
    setWinningFaceIndex(null);

    if (pacing.totalMs <= 0) {
      finalizeToss(plan);
      return;
    }

    for (const step of pacing.steps) {
      const applyStep = () => {
        setPhase(step.phase);
        if (step.phase === "tumbling") {
          setRotateX(plan.targetRotateX + (plan.kind === "coin" ? 24 : 32));
          setRotateY(plan.targetRotateY - 24);
          setRotateZ(plan.kind === "coin" ? 12 : -14);
          onTickRef.current?.();
        } else if (step.phase === "bouncing") {
          setRotateX(plan.targetRotateX + (plan.kind === "coin" ? 9 : 12));
          setRotateY(plan.targetRotateY - 8);
          setRotateZ(plan.kind === "coin" ? -6 : 8);
        } else if (step.phase === "wobbling" || step.phase === "beat") {
          setRotateX(plan.targetRotateX);
          setRotateY(plan.targetRotateY);
          setRotateZ(0);
        }
      };

      if (step.atMs === 0) {
        applyStep();
      } else {
        schedule(applyStep, step.atMs, runId);
      }
    }

    for (const tickAtMs of [...pacing.bounceTickAtMs, ...pacing.wobbleTickAtMs]) {
      schedule(() => onTickRef.current?.(), tickAtMs, runId);
    }

    schedule(() => finalizeToss(plan), pacing.totalMs, runId);
  }, [
    clearTimers,
    dramaLevel,
    finalizeToss,
    isBusy,
    isRecording,
    isSupported,
    pool,
    prefersReducedMotion,
    rotateX,
    rotateY,
    schedule,
  ]);

  useAutoRunTrigger(autoRunToken, toss);

  return {
    isSupported,
    kind,
    phase,
    faces,
    rotateX,
    rotateY,
    rotateZ,
    phaseDurations,
    winningFaceIndex,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    toss,
    skipToss,
  };
}
