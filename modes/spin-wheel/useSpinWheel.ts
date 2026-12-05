// modes/spin-wheel/useSpinWheel.ts — Phase-paced rAF spin wheel hook supporting drama scaling and Skip
"use client";

import { useMotionValue, type MotionValue } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import { resolveModePacingTimeline } from "@/lib/pacing";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildWheelSlices,
  createSpinPlan,
  getSliceIndexAtPointer,
  SPIN_WHEEL_MODE_ID,
  type SpinPlan,
  type WheelSlice,
} from "./spin-wheel.logic";
import { sampleWheelRotationAtElapsed } from "./spin-wheel-pacing";

export const SPIN_DURATION_SECONDS = 10;
const MIN_TICK_INTERVAL_MS = 22;

export interface UseSpinWheelOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UseSpinWheelResult {
  slices: WheelSlice[];
  totalWeight: number;
  rotationMotion: MotionValue<number>;
  pointerSlice: WheelSlice | null;
  isSpinning: boolean;
  lastResult: ModePickResult | null;
  handleSpin: () => void;
  skipSpin: () => void;
}

export function useSpinWheel({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseSpinWheelOptions): UseSpinWheelResult {
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
  const rotationMotion = useMotionValue(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerSliceIndex, setPointerSliceIndex] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const rotationRef = useRef(0);
  const lastTickAtRef = useRef(0);
  const lastPointerIndexRef = useRef(-1);
  const rafIdRef = useRef<number | null>(null);
  const activePlanRef = useRef<SpinPlan | null>(null);
  const onTickRef = useRef(onTick);
  const onPickCompleteRef = useRef(onPickComplete);

  useEffect(() => {
    onTickRef.current = onTick;
    onPickCompleteRef.current = onPickComplete;
  }, [onPickComplete, onTick]);

  const stopRaf = useCallback(() => {
    if (rafIdRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopRaf();
    };
  }, [stopRaf]);

  const { slices, totalWeight } = useMemo(
    () => buildWheelSlices(pool.items),
    [pool.items]
  );

  const finalizeSpin = useCallback(
    (plan: SpinPlan) => {
      stopRaf();
      activePlanRef.current = null;
      rotationRef.current = plan.targetRotation;
      rotationMotion.set(plan.targetRotation);
      const finalIdx = getSliceIndexAtPointer(slices, plan.targetRotation);
      lastPointerIndexRef.current = finalIdx;
      setPointerSliceIndex(finalIdx >= 0 ? finalIdx : plan.winningSlice.index);
      setIsSpinning(false);
      setLastResult(plan.result);
      void onPickCompleteRef.current(plan.result);
    },
    [rotationMotion, slices, stopRaf]
  );

  const skipSpin = useCallback(() => {
    const plan = activePlanRef.current;
    if (!plan) return;
    finalizeSpin(plan);
  }, [finalizeSpin]);

  const handleSpin = useCallback(() => {
    if (pool.items.length < 2 || isSpinning || isRecording) {
      return;
    }

    stopRaf();
    const timeline = resolveModePacingTimeline(
      SPIN_WHEEL_MODE_ID,
      dramaLevel,
      prefersReducedMotion
    );
    const startRotation = rotationRef.current;
    const extraSpins =
      timeline.totalMs <= 0 ? 0 : dramaLevel === "quick" ? 5 : dramaLevel === "epic" ? 9 : 7;
    const plan = createSpinPlan(pool, startRotation, extraSpins);
    activePlanRef.current = plan;

    if (timeline.totalMs <= 0) {
      finalizeSpin(plan);
      return;
    }

    setIsSpinning(true);
    setLastResult(null);
    lastTickAtRef.current = 0;

    const startedAt = performance.now();

    const frame = (now: number) => {
      if (activePlanRef.current !== plan) return;
      const elapsedMs = now - startedAt;
      const sample = sampleWheelRotationAtElapsed(
        startRotation,
        plan.targetRotation,
        plan.winningSlice.sweepAngle,
        timeline,
        elapsedMs
      );

      rotationRef.current = sample.rotation;
      rotationMotion.set(sample.rotation);

      const idx = getSliceIndexAtPointer(slices, sample.rotation);
      if (idx >= 0 && idx !== lastPointerIndexRef.current) {
        lastPointerIndexRef.current = idx;
        setPointerSliceIndex(idx);
        if (now - lastTickAtRef.current >= MIN_TICK_INTERVAL_MS) {
          lastTickAtRef.current = now;
          onTickRef.current?.();
        }
      }

      if (sample.isComplete) {
        finalizeSpin(plan);
        return;
      }

      rafIdRef.current = requestAnimationFrame(frame);
    };

    rafIdRef.current = requestAnimationFrame(frame);
  }, [
    dramaLevel,
    finalizeSpin,
    isRecording,
    isSpinning,
    pool,
    prefersReducedMotion,
    rotationMotion,
    slices,
    stopRaf,
  ]);

  useAutoRunTrigger(autoRunToken, handleSpin);

  const safeIndex =
    pointerSliceIndex >= 0 && pointerSliceIndex < slices.length
      ? pointerSliceIndex
      : 0;
  const pointerSlice = slices[safeIndex] ?? null;

  return {
    slices,
    totalWeight,
    rotationMotion,
    pointerSlice,
    isSpinning,
    lastResult,
    handleSpin,
    skipSpin,
  };
}
