// modes/gift-box/useGiftBox.ts — Authoritative gift box timeline with showcase state, wrap wave, hop shuffle, and Skip
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCelebration, useDramaLevel } from "@/hooks";
import { buildShufflePlan, type ShufflePlan } from "@/lib/pick/shuffle-plan";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  computeGiftBoxProbabilities,
  createGiftHopPlan,
  createShowcaseGiftBoxes,
  runGiftBox,
  type GiftBoxSlot,
} from "./gift-box.logic";
import {
  computeGiftBoxPacingSchedule,
  type GiftBoxPhase,
} from "./gift-box-pacing";
import type { GiftBoxPhaseDurations, UseGiftBoxResult } from "./gift-box.types";
import { useGiftBoxStage } from "./useGiftBoxStage";

export type { GiftBoxPhase };

function pickRandomBoxIndex(length: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % length;
}

export function useGiftBox({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseGiftBoxResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { dramaLevel } = useDramaLevel();
  const { triggerTick } = useCelebration();
  const [round, setRound] = useState(1);
  const [boxes, setBoxes] = useState<GiftBoxSlot[]>(() =>
    createShowcaseGiftBoxes(pool.items, 1)
  );
  const [phase, setPhase] = useState<GiftBoxPhase>("ready");
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);
  const [shufflePlan, setShufflePlan] = useState<ShufflePlan | null>(null);
  const [phaseDurations, setPhaseDurations] = useState<GiftBoxPhaseDurations>({
    shakeMs: 1600,
    lidPopMs: 1500,
    prizeRiseMs: 1400,
  });

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const pendingRef = useRef<{ slotId: string; result: ModePickResult } | null>(null);

  const { totalWeight, probabilitiesByItemId, tiersByItemId } = useMemo(
    () => computeGiftBoxProbabilities(pool.items),
    [pool.items]
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => () => { runIdRef.current += 1; clearTimers(); pendingRef.current = null; }, [clearTimers]);

  const onWrapComplete = useCallback(() => {
    setBoxes((current) => current.map((b) => ({ ...b, state: "sealed", revealedItem: null })));
  }, []);

  const onShuffleComplete = useCallback(() => {
    setShufflePlan(null);
  }, []);

  const {
    stage,
    buttonLabel,
    startWrapSequence,
    handleBoxTapAttempt,
    finishRevealToShowcase,
    skipToReady,
  } = useGiftBoxStage({

    poolId: pool.id,
    itemCount: pool.items.length,
    reducedMotion: prefersReducedMotion,
    onWrapComplete,
    onShuffleComplete,
  });

  const [prevPoolId, setPrevPoolId] = useState(pool.id);
  if (pool.id !== prevPoolId) {
    setPrevPoolId(pool.id);
    setRound(1);
    setBoxes(createShowcaseGiftBoxes(pool.items, 1));
    setActiveSlotId(null);
    setLastResult(null);
    setPhase("ready");
    setShufflePlan(null);
  }

  const schedule = useCallback((fn: () => void, delayMs: number, runId: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (runIdRef.current !== runId) return;
      fn();
    }, delayMs);
    timersRef.current.add(id);
  }, []);

  const finalizeOpen = useCallback(
    (slotId: string, result: ModePickResult) => {
      pendingRef.current = null;
      const winner = result.selectedItems[0] ?? null;
      setBoxes((current) =>
        current.map((box) => (box.slotId === slotId ? { ...box, state: "opened", revealedItem: winner } : box))
      );
      setPhase("opened");
      setLastResult(result);
      void onPickComplete(result);
    },
    [onPickComplete]
  );

  const openTargetBox = useCallback(
    (slotId: string) => {
      const result = runGiftBox(pool);

      const winner = result.selectedItems[0];
      if (!winner) return;

      clearTimers();
      const runId = runIdRef.current + 1;
      runIdRef.current = runId;

      const pacing = computeGiftBoxPacingSchedule(dramaLevel, prefersReducedMotion);
      setPhaseDurations({ shakeMs: pacing.shakeMs, lidPopMs: pacing.lidPopMs, prizeRiseMs: pacing.prizeRiseMs });
      setLastResult(null);
      setActiveSlotId(slotId);

      if (pacing.totalMs <= 0) {
        finalizeOpen(slotId, result);
        return;
      }

      pendingRef.current = { slotId, result };
      for (const step of pacing.steps) {
        const applyStep = () => {
          setPhase(step.phase);
          const nextBoxState: GiftBoxSlot["state"] = step.phase === "beat" ? "opened" : step.phase;
          setBoxes((current) =>
            current.map((b) => (b.slotId === slotId ? { ...b, state: nextBoxState, revealedItem: winner } : b))
          );
        };
        if (step.atMs === 0) applyStep();
        else schedule(applyStep, step.atMs, runId);
      }
      schedule(() => finalizeOpen(slotId, result), pacing.totalMs, runId);
    },
    [clearTimers, dramaLevel, finalizeOpen, pool, prefersReducedMotion, schedule]
  );

  const isBusy = phase === "shaking" || phase === "pre-pop" || phase === "opening" || phase === "rising" || phase === "beat";

  const handleSelectBox = useCallback(
    (slotId: string) => {
      if (pool.items.length < 2 || isBusy || isRecording) return;
      if (!handleBoxTapAttempt(slotId)) return;
      openTargetBox(slotId);
    },
    [handleBoxTapAttempt, isBusy, isRecording, openTargetBox, pool.items.length]
  );


  const handlePrimaryAction = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    if (stage === "revealed") {
      finishRevealToShowcase();
      const nextRound = round + 1;
      setRound(nextRound);
      setBoxes(createShowcaseGiftBoxes(pool.items, nextRound));
      setActiveSlotId(null);
      setLastResult(null);
      setPhase("ready");
      return;
    }

    clearTimers();
    const { plan: planOpts } = createGiftHopPlan(boxes, pool.items, round, 4, prefersReducedMotion);
    const plan = buildShufflePlan(planOpts);
    setShufflePlan(plan);
    for (const tickMs of plan.tickTimesMs) {
      setTimeout(() => triggerTick(), 1200 + tickMs);
    }
    startWrapSequence();
  }, [boxes, clearTimers, finishRevealToShowcase, isBusy, isRecording, pool.items, prefersReducedMotion, round, stage, startWrapSequence, triggerTick]);

  const skipOpen = useCallback(() => {
    if (stage === "flipDown" || stage === "shuffle") {
      skipToReady();
      setShufflePlan(null);
      setBoxes((current) => current.map((b) => ({ ...b, state: "sealed", revealedItem: null })));
      return;
    }
    const pending = pendingRef.current;
    if (!pending || !isBusy) return;
    runIdRef.current += 1;
    clearTimers();
    finalizeOpen(pending.slotId, pending.result);
  }, [clearTimers, finalizeOpen, isBusy, skipToReady, stage]);

  const handleAutoRun = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    if (stage === "showcase") handlePrimaryAction();
    else if (stage === "ready") {
      const chosen = boxes[pickRandomBoxIndex(boxes.length)];
      if (chosen) handleSelectBox(chosen.slotId);
    }
  }, [boxes, handlePrimaryAction, handleSelectBox, isBusy, isRecording, pool.items.length, stage]);

  useAutoRunTrigger(autoRunToken, handleAutoRun);

  return {
    boxes, round, stage, phase, buttonLabel, activeSlotId, lastResult, totalWeight,
    probabilitiesByItemId, tiersByItemId, phaseDurations, prefersReducedMotion,
    shufflePlan, handleSelectBox, handlePrimaryAction, skipOpen,
  };
}
