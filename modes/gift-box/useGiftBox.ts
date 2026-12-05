// modes/gift-box/useGiftBox.ts — Authoritative drama-scaled unboxing timeline (escalating shake, pre-pop pause, lid pop + rays, prize rise, silent beat) with Skip
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  computeGiftBoxProbabilities,
  createSealedGiftBoxes,
  runGiftBox,
  type GiftBoxRarityTier,
  type GiftBoxSlot,
} from "./gift-box.logic";
import {
  computeGiftBoxPacingSchedule,
  type GiftBoxPhase,
} from "./gift-box-pacing";

export type { GiftBoxPhase };

function pickRandomBoxIndex(length: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % length;
}

export interface GiftBoxPhaseDurations {
  shakeMs: number;
  lidPopMs: number;
  prizeRiseMs: number;
}

export interface UseGiftBoxResult {
  boxes: GiftBoxSlot[];
  round: number;
  phase: GiftBoxPhase;
  activeSlotId: string | null;
  lastResult: ModePickResult | null;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  tiersByItemId: Record<string, GiftBoxRarityTier>;
  phaseDurations: GiftBoxPhaseDurations;
  prefersReducedMotion: boolean;
  handleSelectBox: (slotId: string) => void;
  handleResetBoxes: () => void;
  skipOpen: () => void;
}

export function useGiftBox({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseGiftBoxResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { dramaLevel } = useDramaLevel();
  const [round, setRound] = useState(1);
  const [boxes, setBoxes] = useState<GiftBoxSlot[]>(() =>
    createSealedGiftBoxes(pool.items, 1)
  );
  const [phase, setPhase] = useState<GiftBoxPhase>("ready");
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);
  const [phaseDurations, setPhaseDurations] = useState<GiftBoxPhaseDurations>({
    shakeMs: 1600,
    lidPopMs: 1500,
    prizeRiseMs: 1400,
  });

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const activeRoundRef = useRef(1);
  const pendingRef = useRef<{ slotId: string; result: ModePickResult } | null>(null);

  const { totalWeight, probabilitiesByItemId, tiersByItemId } = useMemo(
    () => computeGiftBoxProbabilities(pool.items),
    [pool.items]
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => () => {
    runIdRef.current += 1;
    clearTimers();
    pendingRef.current = null;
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

  const finalizeOpen = useCallback(
    (slotId: string, result: ModePickResult) => {
      pendingRef.current = null;
      const winner = result.selectedItems[0] ?? null;
      setBoxes((current) =>
        current.map((box) =>
          box.slotId === slotId
            ? { ...box, state: "opened", revealedItem: winner }
            : box
        )
      );
      setPhase("opened");
      setLastResult(result);
      void onPickComplete(result);
    },
    [onPickComplete]
  );

  const openTargetBox = useCallback(
    (slotId: string, targetBoxes: GiftBoxSlot[]) => {
      const result = runGiftBox(pool);
      const winner = result.selectedItems[0];
      if (!winner) return;

      clearTimers();
      const runId = runIdRef.current + 1;
      runIdRef.current = runId;

      const pacing = computeGiftBoxPacingSchedule(dramaLevel, prefersReducedMotion);
      setPhaseDurations({
        shakeMs: pacing.shakeMs,
        lidPopMs: pacing.lidPopMs,
        prizeRiseMs: pacing.prizeRiseMs,
      });
      setLastResult(null);
      setActiveSlotId(slotId);

      if (pacing.totalMs <= 0) {
        pendingRef.current = null;
        setBoxes(
          targetBoxes.map((box) =>
            box.slotId === slotId ? { ...box, state: "opened", revealedItem: winner } : box
          )
        );
        setPhase("opened");
        setLastResult(result);
        void onPickComplete(result);
        return;
      }

      pendingRef.current = { slotId, result };
      for (const step of pacing.steps) {
        const applyStep = () => {
          setPhase(step.phase);
          const nextBoxState: GiftBoxSlot["state"] = step.phase === "beat" ? "opened" : step.phase;
          const updateTarget = (list: GiftBoxSlot[]) =>
            list.map((box) =>
              box.slotId === slotId ? { ...box, state: nextBoxState, revealedItem: winner } : box
            );
          if (step.atMs === 0) setBoxes(updateTarget(targetBoxes));
          else setBoxes((current) => updateTarget(current));
        };
        if (step.atMs === 0) applyStep();
        else schedule(applyStep, step.atMs, runId);
      }

      schedule(() => finalizeOpen(slotId, result), pacing.totalMs, runId);
    },
    [clearTimers, dramaLevel, finalizeOpen, onPickComplete, pool, prefersReducedMotion, schedule]
  );

  const isBusy =
    phase === "shaking" ||
    phase === "pre-pop" ||
    phase === "opening" ||
    phase === "rising" ||
    phase === "beat";

  const skipOpen = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending || !isBusy) return;
    runIdRef.current += 1;
    clearTimers();
    finalizeOpen(pending.slotId, pending.result);
  }, [clearTimers, finalizeOpen, isBusy]);

  const handleSelectBox = useCallback(
    (slotId: string) => {
      if (pool.items.length < 2 || phase !== "ready" || isRecording) return;
      openTargetBox(slotId, boxes);
    },
    [boxes, isRecording, openTargetBox, phase, pool.items.length]
  );

  const handleAutoOpenBox = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    const needsFreshBoxes = phase !== "ready" || boxes.length !== pool.items.length;
    const nextRound = needsFreshBoxes ? activeRoundRef.current + 1 : activeRoundRef.current;
    const targetBoxes = needsFreshBoxes ? createSealedGiftBoxes(pool.items, nextRound) : boxes;
    if (targetBoxes.length === 0) return;
    if (needsFreshBoxes) {
      activeRoundRef.current = nextRound;
      setRound(nextRound);
    }
    const chosenBox = targetBoxes[pickRandomBoxIndex(targetBoxes.length)];
    openTargetBox(chosenBox.slotId, targetBoxes);
  }, [boxes, isBusy, isRecording, openTargetBox, phase, pool.items]);

  useAutoRunTrigger(autoRunToken, handleAutoOpenBox);

  const handleResetBoxes = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    runIdRef.current += 1;
    clearTimers();
    pendingRef.current = null;
    const nextRound = activeRoundRef.current + 1;
    activeRoundRef.current = nextRound;
    setRound(nextRound);
    setBoxes(createSealedGiftBoxes(pool.items, nextRound));
    setActiveSlotId(null);
    setLastResult(null);
    setPhase("ready");
  }, [clearTimers, isBusy, isRecording, pool.items]);

  return {
    boxes,
    round,
    phase,
    activeSlotId,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    tiersByItemId,
    phaseDurations,
    prefersReducedMotion,
    handleSelectBox,
    handleResetBoxes,
    skipOpen,
  };
}
