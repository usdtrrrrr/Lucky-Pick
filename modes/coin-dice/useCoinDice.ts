"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

export type CoinDicePhase = "ready" | "tumbling" | "wobbling" | "settled";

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
  winningFaceIndex: number | null;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  toss: () => void;
}

export function useCoinDice({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseCoinDiceOptions): UseCoinDiceResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isSupported = isSupportedCoinDiceCount(pool.items.length);
  const kind = getCoinDiceKind(pool.items.length);

  const [phase, setPhase] = useState<CoinDicePhase>("ready");
  const [rotateX, setRotateX] = useState(kind === "coin" ? 0 : -14);
  const [rotateY, setRotateY] = useState(kind === "coin" ? 0 : 22);
  const [rotateZ, setRotateZ] = useState(0);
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
    };
  }, [clearTimers]);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeCoinDiceProbabilities(pool.items),
    [pool.items]
  );

  const faces = useMemo(
    () => (isSupported ? buildCoinDiceFaces(pool.items) : []),
    [isSupported, pool.items]
  );

  const toss = useCallback(() => {
    if (
      !isSupported ||
      phase === "tumbling" ||
      phase === "wobbling" ||
      isRecording
    ) {
      return;
    }

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createCoinDicePlan(pool, rotateX, rotateY);
    pendingPlanRef.current = plan;
    setLastResult(null);
    setWinningFaceIndex(null);

    if (prefersReducedMotion) {
      setRotateX(plan.targetRotateX);
      setRotateY(plan.targetRotateY);
      setRotateZ(0);
      setWinningFaceIndex(plan.winningFaceIndex);
      setPhase("settled");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    setPhase("tumbling");
    setRotateX(plan.targetRotateX + (plan.kind === "coin" ? 12 : 18));
    setRotateY(plan.targetRotateY - 16);
    setRotateZ(plan.kind === "coin" ? 8 : -10);
    onTickRef.current?.();

    const wobbleTimer = setTimeout(() => {
      timersRef.current.delete(wobbleTimer);
      if (runIdRef.current !== runId) return;

      setPhase("wobbling");
      setRotateX(plan.targetRotateX);
      setRotateY(plan.targetRotateY);
      setRotateZ(0);
      onTickRef.current?.();

      const settleTimer = setTimeout(() => {
        timersRef.current.delete(settleTimer);
        if (runIdRef.current !== runId) return;

        setWinningFaceIndex(plan.winningFaceIndex);
        setPhase("settled");
        setLastResult(plan.result);
        void onPickComplete(plan.result);
      }, 680);

      timersRef.current.add(settleTimer);
    }, 1250);

    timersRef.current.add(wobbleTimer);
  }, [
    clearTimers,
    isRecording,
    isSupported,
    onPickComplete,
    phase,
    pool,
    prefersReducedMotion,
    rotateX,
    rotateY,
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
    winningFaceIndex,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    toss,
  };
}
