"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildInitialReels,
  computeSlotMachineProbabilities,
  createSlotSpinPlan,
  SLOT_REEL_COUNT,
  type ReelPlan,
} from "./slot-machine.logic";

export type SlotMachinePhase = "ready" | "spinning" | "revealed";

export interface UseSlotMachineResult {
  spinRound: number;
  phase: SlotMachinePhase;
  reels: ReelPlan[];
  settledReels: boolean[];
  lastResult: ModePickResult | null;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  prefersReducedMotion: boolean;
  leverPulled: boolean;
  handlePullLever: () => void;
  handleReelComplete: (completedRound: number, reelIndex: number) => void;
}

export function useSlotMachine({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseSlotMachineResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [spinRound, setSpinRound] = useState(0);
  const [phase, setPhase] = useState<SlotMachinePhase>("ready");
  const [reels, setReels] = useState<ReelPlan[]>(() =>
    buildInitialReels(pool.items)
  );
  const [settledReels, setSettledReels] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);
  const [leverPulled, setLeverPulled] = useState(false);

  const activeRoundRef = useRef(0);
  const pendingResultRef = useRef<ModePickResult | null>(null);
  const settledFlagsRef = useRef<boolean[]>([false, false, false]);
  const leverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeSlotMachineProbabilities(pool.items),
    [pool.items]
  );

  useEffect(() => {
    return () => {
      pendingResultRef.current = null;
      if (leverTimerRef.current) {
        clearTimeout(leverTimerRef.current);
      }
    };
  }, []);

  const handleReelComplete = useCallback(
    (completedRound: number, reelIndex: number) => {
      if (completedRound === 0 || completedRound !== activeRoundRef.current) {
        return;
      }
      if (settledFlagsRef.current[reelIndex]) {
        return;
      }

      const nextFlags = [...settledFlagsRef.current];
      nextFlags[reelIndex] = true;
      settledFlagsRef.current = nextFlags;
      setSettledReels(nextFlags);

      const allSettled =
        nextFlags.length === SLOT_REEL_COUNT && nextFlags.every(Boolean);
      if (!allSettled) {
        return;
      }

      const pending = pendingResultRef.current;
      if (!pending) {
        return;
      }
      pendingResultRef.current = null;
      setPhase("revealed");
      setLastResult(pending);
      void onPickComplete(pending);
    },
    [onPickComplete]
  );

  const handlePullLever = useCallback(() => {
    if (pool.items.length < 2 || phase === "spinning" || isRecording) {
      return;
    }

    const nextRound = activeRoundRef.current + 1;
    activeRoundRef.current = nextRound;
    const plan = createSlotSpinPlan(pool, reels, prefersReducedMotion);

    setLeverPulled(true);
    if (leverTimerRef.current) {
      clearTimeout(leverTimerRef.current);
    }
    leverTimerRef.current = setTimeout(() => {
      setLeverPulled(false);
    }, 260);

    if (prefersReducedMotion) {
      pendingResultRef.current = null;
      settledFlagsRef.current = [true, true, true];
      setSpinRound(nextRound);
      setReels(plan.reels);
      setSettledReels([true, true, true]);
      setPhase("revealed");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    pendingResultRef.current = plan.result;
    settledFlagsRef.current = [false, false, false];
    setSpinRound(nextRound);
    setReels(plan.reels);
    setSettledReels([false, false, false]);
    setPhase("spinning");
  }, [isRecording, onPickComplete, phase, pool, prefersReducedMotion, reels]);

  useAutoRunTrigger(autoRunToken, handlePullLever);

  return {
    spinRound,
    phase,
    reels,
    settledReels,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    prefersReducedMotion,
    leverPulled,
    handlePullLever,
    handleReelComplete,
  };
}
