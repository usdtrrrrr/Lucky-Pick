"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildWheelSlices,
  createSpinPlan,
  type WheelSlice,
} from "./spin-wheel.logic";

export const SPIN_DURATION_SECONDS = 3.4;

export interface UseSpinWheelOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UseSpinWheelResult {
  slices: WheelSlice[];
  totalWeight: number;
  rotation: number;
  spinDuration: number;
  isSpinning: boolean;
  lastResult: ModePickResult | null;
  handleSpin: () => void;
  settlePendingSpin: () => void;
}

export function useSpinWheel({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseSpinWheelOptions): UseSpinWheelResult {
  const prefersReducedMotion = useReducedMotion();
  const [rotation, setRotation] = useState(0);
  const [spinDuration, setSpinDuration] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const pendingResultRef = useRef<ModePickResult | null>(null);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const { slices, totalWeight } = useMemo(
    () => buildWheelSlices(pool.items),
    [pool.items]
  );

  useEffect(() => {
    if (!isSpinning || prefersReducedMotion) {
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const startedAt = performance.now();
    const totalMs = SPIN_DURATION_SECONDS * 1000 - 160;

    const scheduleTick = () => {
      if (cancelled) return;
      onTickRef.current?.();
      const elapsed = performance.now() - startedAt;
      if (elapsed >= totalMs) return;
      const progress = elapsed / totalMs;
      const delay = Math.round(65 + 245 * progress * progress);
      timeoutId = setTimeout(scheduleTick, delay);
    };

    timeoutId = setTimeout(scheduleTick, 55);

    return () => {
      cancelled = true;
      if (timeoutId !== null) clearTimeout(timeoutId);
    };
  }, [isSpinning, prefersReducedMotion]);

  const settlePendingSpin = useCallback(() => {
    const pending = pendingResultRef.current;
    if (!pending) return;
    pendingResultRef.current = null;
    setLastResult(pending);
    setIsSpinning(false);
    void onPickComplete(pending);
  }, [onPickComplete]);

  const handleSpin = useCallback(() => {
    if (pool.items.length < 2 || isSpinning || isRecording) {
      return;
    }

    const extraSpins = prefersReducedMotion ? 0 : 5;
    const plan = createSpinPlan(pool, rotation, extraSpins);

    if (prefersReducedMotion) {
      pendingResultRef.current = null;
      setSpinDuration(0.01);
      setRotation(plan.targetRotation);
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    pendingResultRef.current = plan.result;
    setIsSpinning(true);
    setSpinDuration(SPIN_DURATION_SECONDS);
    setRotation(plan.targetRotation);
  }, [isRecording, isSpinning, onPickComplete, pool, prefersReducedMotion, rotation]);

  useAutoRunTrigger(autoRunToken, handleSpin);

  return {
    slices,
    totalWeight,
    rotation,
    spinDuration,
    isSpinning,
    lastResult,
    handleSpin,
    settlePendingSpin,
  };
}
