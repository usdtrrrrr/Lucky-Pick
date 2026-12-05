// modes/slot-machine/useSlotMachine.ts — Paced 3-reel slot machine hook with name-splitting, drama scaling, tease state, beat pause, and Skip
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import {
  isPersonNameList,
  type VietnameseNameParts,
} from "@/lib/pick/vietnamese-name-splitter";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildInitialReels,
  computeSlotMachineProbabilities,
  createSlotSpinPlan,
  type ReelPlan,
  type SlotSpinPlan,
} from "./slot-machine.logic";

export type SlotMachinePhase = "ready" | "spinning" | "beat" | "revealed";

export interface UseSlotMachineResult {
  spinRound: number;
  phase: SlotMachinePhase;
  reels: ReelPlan[];
  settledReels: boolean[];
  isTeasingReel3: boolean;
  isSkipped: boolean;
  isPersonName: boolean;
  splitMode: boolean;
  winnerParts: VietnameseNameParts | null;
  toggleSplitMode: () => void;
  lastResult: ModePickResult | null;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  prefersReducedMotion: boolean;
  leverPulled: boolean;
  handlePullLever: () => void;
  skipSpin: () => void;
}

export function useSlotMachine({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseSlotMachineResult {
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
  const isPersonName = useMemo(() => isPersonNameList(pool.items), [pool.items]);
  const [splitMode, setSplitMode] = useState<boolean>(() => isPersonNameList(pool.items));
  const [winnerParts, setWinnerParts] = useState<VietnameseNameParts | null>(null);
  const [prevPoolId, setPrevPoolId] = useState(pool.id);
  const [isTeaseSpin, setIsTeaseSpin] = useState(false);
  const [spinRound, setSpinRound] = useState(0);
  const [phase, setPhase] = useState<SlotMachinePhase>("ready");
  const [reels, setReels] = useState<ReelPlan[]>(() =>
    buildInitialReels(pool.items, isPersonNameList(pool.items))
  );
  const [settledReels, setSettledReels] = useState<boolean[]>([false, false, false]);
  const [isSkipped, setIsSkipped] = useState(false);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);
  const [leverPulled, setLeverPulled] = useState(false);

  if (pool.id !== prevPoolId) {
    setPrevPoolId(pool.id);
    const shouldSplit = isPersonNameList(pool.items);
    setSplitMode(shouldSplit);
    setReels(buildInitialReels(pool.items, shouldSplit));
    setWinnerParts(null);
  }

  const activeRoundRef = useRef(0);
  const activePlanRef = useRef<SlotSpinPlan | null>(null);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const onPickCompleteRef = useRef(onPickComplete);

  useEffect(() => {
    onPickCompleteRef.current = onPickComplete;
  }, [onPickComplete]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      activeRoundRef.current += 1;
      activePlanRef.current = null;
      clearTimers();
    };
  }, [clearTimers]);

  const toggleSplitMode = useCallback(() => {
    if (phase === "spinning" || phase === "beat") return;
    setSplitMode((prev) => {
      const next = !prev;
      setReels(buildInitialReels(pool.items, next));
      return next;
    });
  }, [phase, pool.items]);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeSlotMachineProbabilities(pool.items),
    [pool.items]
  );

  const finalizeSpin = useCallback(
    (plan: SlotSpinPlan, skipped: boolean) => {
      clearTimers();
      activePlanRef.current = null;
      setSettledReels([true, true, true]);
      setIsSkipped(skipped);
      setLeverPulled(false);
      setPhase("revealed");
      setLastResult(plan.result);
      void onPickCompleteRef.current(plan.result);
    },
    [clearTimers]
  );

  const skipSpin = useCallback(() => {
    const plan = activePlanRef.current;
    if (!plan) return;
    activeRoundRef.current += 1;
    finalizeSpin(plan, true);
  }, [finalizeSpin]);

  const handlePullLever = useCallback(() => {
    if (
      pool.items.length < 2 ||
      phase === "spinning" ||
      phase === "beat" ||
      isRecording
    ) {
      return;
    }

    clearTimers();
    const nextRound = activeRoundRef.current + 1;
    activeRoundRef.current = nextRound;

    const plan = createSlotSpinPlan(
      pool,
      reels,
      prefersReducedMotion,
      dramaLevel,
      splitMode
    );
    activePlanRef.current = plan;
    setSpinRound(nextRound);
    setReels(plan.reels);
    setWinnerParts(plan.winnerParts ?? null);
    setIsTeaseSpin(Boolean(plan.isTease));
    setIsSkipped(false);
    setLastResult(null);

    if (plan.schedule.timeline.totalMs <= 0) {
      setLeverPulled(false);
      finalizeSpin(plan, false);
      return;
    }

    setLeverPulled(true);
    const leverTimer = setTimeout(() => {
      timersRef.current.delete(leverTimer);
      setLeverPulled(false);
    }, Math.min(340, Math.max(180, plan.schedule.leverPullMs)));
    timersRef.current.add(leverTimer);

    setSettledReels([false, false, false]);
    setPhase("spinning");

    plan.schedule.reelStopAtMs.forEach((stopAtMs, reelIdx) => {
      const stopTimer = setTimeout(() => {
        timersRef.current.delete(stopTimer);
        if (activeRoundRef.current !== nextRound) return;

        setSettledReels((prev) => {
          const next = [...prev];
          next[reelIdx] = true;
          return next;
        });

        if (reelIdx === 2) {
          setPhase("beat");
        }
      }, stopAtMs);
      timersRef.current.add(stopTimer);
    });

    const revealTimer = setTimeout(() => {
      timersRef.current.delete(revealTimer);
      if (activeRoundRef.current !== nextRound) return;
      finalizeSpin(plan, false);
    }, plan.schedule.revealAtMs);
    timersRef.current.add(revealTimer);
  }, [
    clearTimers,
    dramaLevel,
    finalizeSpin,
    isRecording,
    phase,
    pool,
    prefersReducedMotion,
    reels,
    splitMode,
  ]);

  useAutoRunTrigger(autoRunToken, handlePullLever);

  const isTeasingReel3 =
    phase === "spinning" &&
    settledReels[0] &&
    settledReels[1] &&
    !settledReels[2] &&
    (isTeaseSpin || !splitMode);

  return {
    spinRound,
    phase,
    reels,
    settledReels,
    isTeasingReel3,
    isSkipped,
    isPersonName,
    splitMode,
    winnerParts,
    toggleSplitMode,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    prefersReducedMotion,
    leverPulled,
    handlePullLever,
    skipSpin,
  };
}
