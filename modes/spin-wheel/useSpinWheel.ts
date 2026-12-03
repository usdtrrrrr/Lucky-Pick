// modes/spin-wheel/useSpinWheel.ts — Motion-synced spin wheel hook with live pointer slice tracking and tick audio
"use client";

import { animate, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildWheelSlices,
  createSpinPlan,
  getSliceIndexAtPointer,
  type WheelSlice,
} from "./spin-wheel.logic";

export const SPIN_DURATION_SECONDS = 3.4;
const MIN_TICK_INTERVAL_MS = 38;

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
}

export function useSpinWheel({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UseSpinWheelOptions): UseSpinWheelResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const rotationMotion = useMotionValue(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerSliceIndex, setPointerSliceIndex] = useState(0);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const rotationRef = useRef(0);
  const lastTickAtRef = useRef(0);
  const lastPointerIndexRef = useRef(-1);
  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    return () => {
      animControlsRef.current?.stop();
    };
  }, []);

  const { slices, totalWeight } = useMemo(
    () => buildWheelSlices(pool.items),
    [pool.items]
  );

  const handleSpin = useCallback(() => {
    if (pool.items.length < 2 || isSpinning || isRecording) {
      return;
    }

    animControlsRef.current?.stop();

    const extraSpins = prefersReducedMotion ? 0 : 5;
    const plan = createSpinPlan(pool, rotationRef.current, extraSpins);

    if (prefersReducedMotion) {
      rotationRef.current = plan.targetRotation;
      rotationMotion.set(plan.targetRotation);
      lastPointerIndexRef.current = plan.winningSlice.index;
      setPointerSliceIndex(plan.winningSlice.index);
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    setIsSpinning(true);
    setLastResult(null);
    lastTickAtRef.current = 0;

    const controls = animate(rotationMotion, plan.targetRotation, {
      duration: SPIN_DURATION_SECONDS,
      ease: [0.15, 0.88, 0.2, 1],
      onUpdate: (latest) => {
        rotationRef.current = latest;
        const idx = getSliceIndexAtPointer(slices, latest);
        if (idx >= 0 && idx !== lastPointerIndexRef.current) {
          lastPointerIndexRef.current = idx;
          setPointerSliceIndex(idx);
          const now = performance.now();
          if (now - lastTickAtRef.current >= MIN_TICK_INTERVAL_MS) {
            lastTickAtRef.current = now;
            onTickRef.current?.();
          }
        }
      },
      onComplete: () => {
        rotationRef.current = plan.targetRotation;
        const finalIdx = getSliceIndexAtPointer(slices, plan.targetRotation);
        lastPointerIndexRef.current = finalIdx;
        setPointerSliceIndex(finalIdx >= 0 ? finalIdx : plan.winningSlice.index);
        setIsSpinning(false);
        setLastResult(plan.result);
        void onPickComplete(plan.result);
      },
    });

    animControlsRef.current = controls;
  }, [
    isRecording,
    isSpinning,
    onPickComplete,
    pool,
    prefersReducedMotion,
    rotationMotion,
    slices,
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
  };
}
