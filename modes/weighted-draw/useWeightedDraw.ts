"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  computeItemProbabilities,
  pickOneWeighted,
  runWeightedDraw,
} from "./weighted-draw.logic";

const ROLL_DURATION_MS = 640;
const ROLL_TICK_MS = 70;

export interface UseWeightedDrawResult {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  maxDrawCount: number;
  clampedDrawCount: number;
  allowDuplicates: boolean;
  isRolling: boolean;
  previewLabel: string | null;
  lastResult: ModePickResult | null;
  selectedIds: Set<string>;
  setDrawCount: (count: number) => void;
  setAllowDuplicates: (allow: boolean) => void;
  handleRunDraw: () => void;
}

export function useWeightedDraw({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseWeightedDrawResult {
  const prefersReducedMotion = useReducedMotion();
  const [drawCount, setDrawCount] = useState(1);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [previewLabel, setPreviewLabel] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeItemProbabilities(pool.items),
    [pool.items]
  );

  const maxDrawCount = allowDuplicates
    ? Math.max(1, Math.min(10, pool.items.length * 2))
    : Math.max(1, Math.min(10, pool.items.length));
  const clampedDrawCount = Math.min(drawCount, maxDrawCount);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const selectedIds = useMemo(
    () => new Set(lastResult?.selectedItems.map((item) => item.id) ?? []),
    [lastResult]
  );

  function executeFinalDraw() {
    const result = runWeightedDraw(pool, {
      drawCount: clampedDrawCount,
      allowDuplicates,
    });
    setLastResult(result);
    setPreviewLabel(null);
    setIsRolling(false);
    void onPickComplete(result);
  }

  function handleRunDraw() {
    if (pool.items.length === 0 || isRolling || isRecording) {
      return;
    }

    if (prefersReducedMotion || pool.items.length === 1) {
      executeFinalDraw();
      return;
    }

    setIsRolling(true);
    setPreviewLabel(pickOneWeighted(pool.items).label);

    intervalRef.current = setInterval(() => {
      setPreviewLabel(pickOneWeighted(pool.items).label);
    }, ROLL_TICK_MS);

    timeoutRef.current = setTimeout(() => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      executeFinalDraw();
    }, ROLL_DURATION_MS);
  }

  useAutoRunTrigger(autoRunToken, handleRunDraw);

  return {
    totalWeight,
    probabilitiesByItemId,
    maxDrawCount,
    clampedDrawCount,
    allowDuplicates,
    isRolling,
    previewLabel,
    lastResult,
    selectedIds,
    setDrawCount,
    setAllowDuplicates,
    handleRunDraw,
  };
}
