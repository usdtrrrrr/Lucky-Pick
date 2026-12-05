// modes/weighted-draw/useWeightedDraw.ts — Drama-scaled blower draw timeline (tumble, slow tube rise, pre-flip silence beat, nameplate flip) with Skip
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  computeItemProbabilities,
  pickOneWeighted,
  runWeightedDraw,
} from "./weighted-draw.logic";
import {
  computeWeightedDrawPacingSchedule,
  type WeightedDrawPhase,
} from "./weighted-draw-pacing";

export type { WeightedDrawPhase };

export interface WeightedDrawPhaseDurations {
  tubeRiseMs: number;
  nameplateFlipMs: number;
}

export interface UseWeightedDrawResult {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  maxDrawCount: number;
  clampedDrawCount: number;
  allowDuplicates: boolean;
  phase: WeightedDrawPhase;
  isRolling: boolean;
  phaseDurations: WeightedDrawPhaseDurations;
  previewLabel: string | null;
  lastResult: ModePickResult | null;
  selectedIds: Set<string>;
  setDrawCount: (count: number) => void;
  setAllowDuplicates: (allow: boolean) => void;
  handleRunDraw: () => void;
  skipDraw: () => void;
}

const TUMBLE_TICK_MS = 110;

export function useWeightedDraw({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseWeightedDrawResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { dramaLevel } = useDramaLevel();
  const [drawCount, setDrawCount] = useState(1);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [phase, setPhase] = useState<WeightedDrawPhase>("ready");
  const [previewLabel, setPreviewLabel] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);
  const [phaseDurations, setPhaseDurations] =
    useState<WeightedDrawPhaseDurations>({
      tubeRiseMs: 3500,
      nameplateFlipMs: 800,
    });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const pendingResultRef = useRef<ModePickResult | null>(null);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeItemProbabilities(pool.items),
    [pool.items]
  );

  const maxDrawCount = allowDuplicates
    ? Math.max(1, Math.min(10, pool.items.length * 2))
    : Math.max(1, Math.min(10, pool.items.length));
  const clampedDrawCount = Math.min(drawCount, maxDrawCount);

  const clearTimers = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearTimers();
      pendingResultRef.current = null;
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

  const selectedIds = useMemo(
    () => new Set(lastResult?.selectedItems.map((item) => item.id) ?? []),
    [lastResult]
  );

  const finalizeDraw = useCallback(
    (result: ModePickResult) => {
      pendingResultRef.current = null;
      setLastResult(result);
      setPreviewLabel(null);
      setPhase("complete");
      void onPickComplete(result);
    },
    [onPickComplete]
  );

  const isRolling =
    phase === "tumble" ||
    phase === "tube-rise" ||
    phase === "pre-flip-beat" ||
    phase === "nameplate-flip";

  const skipDraw = useCallback(() => {
    const pending = pendingResultRef.current;
    if (!pending || !isRolling) return;
    runIdRef.current += 1;
    clearTimers();
    finalizeDraw(pending);
  }, [clearTimers, finalizeDraw, isRolling]);

  const handleRunDraw = useCallback(() => {
    if (pool.items.length === 0 || isRolling || isRecording) {
      return;
    }

    clearTimers();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const result = runWeightedDraw(pool, {
      drawCount: clampedDrawCount,
      allowDuplicates,
    });
    const pacing = computeWeightedDrawPacingSchedule(
      dramaLevel,
      prefersReducedMotion
    );
    setPhaseDurations({
      tubeRiseMs: pacing.tubeRiseMs,
      nameplateFlipMs: pacing.nameplateFlipMs,
    });

    if (pacing.totalMs <= 0 || pool.items.length === 1) {
      pendingResultRef.current = null;
      setLastResult(result);
      setPreviewLabel(null);
      setPhase("complete");
      void onPickComplete(result);
      return;
    }

    pendingResultRef.current = result;
    setLastResult(null);
    setPhase("tumble");
    setPreviewLabel(pickOneWeighted(pool.items).label);

    intervalRef.current = setInterval(() => {
      if (runIdRef.current !== runId) return;
      setPreviewLabel(pickOneWeighted(pool.items).label);
    }, TUMBLE_TICK_MS);

    for (const step of pacing.steps) {
      if (step.atMs === 0) continue;
      schedule(
        () => {
          if (step.phase === "tube-rise" && intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setPreviewLabel(null);
          }
          if (step.phase === "nameplate-flip") {
            setLastResult(result);
          }
          setPhase(step.phase);
        },
        step.atMs,
        runId
      );
    }

    schedule(() => finalizeDraw(result), pacing.totalMs, runId);
  }, [
    allowDuplicates,
    clampedDrawCount,
    clearTimers,
    dramaLevel,
    finalizeDraw,
    isRecording,
    isRolling,
    onPickComplete,
    pool,
    prefersReducedMotion,
    schedule,
  ]);

  useAutoRunTrigger(autoRunToken, handleRunDraw);

  return {
    totalWeight,
    probabilitiesByItemId,
    maxDrawCount,
    clampedDrawCount,
    allowDuplicates,
    phase,
    isRolling,
    phaseDurations,
    previewLabel,
    lastResult,
    selectedIds,
    setDrawCount,
    setAllowDuplicates,
    handleRunDraw,
    skipDraw,
  };
}
