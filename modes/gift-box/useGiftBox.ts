"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

export type GiftBoxPhase = "ready" | "shaking" | "opening" | "opened";

function pickRandomBoxIndex(length: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % length;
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
  prefersReducedMotion: boolean;
  handleSelectBox: (slotId: string) => void;
  handleShakeComplete: (slotId: string, boxRound: number) => void;
  handleRevealComplete: (slotId: string, boxRound: number) => void;
  handleResetBoxes: () => void;
}

export function useGiftBox({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseGiftBoxResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [round, setRound] = useState(1);
  const [boxes, setBoxes] = useState<GiftBoxSlot[]>(() =>
    createSealedGiftBoxes(pool.items, 1)
  );
  const [phase, setPhase] = useState<GiftBoxPhase>("ready");
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const activeRoundRef = useRef(1);
  const pendingRef = useRef<{
    round: number;
    slotId: string;
    result: ModePickResult;
  } | null>(null);

  const { totalWeight, probabilitiesByItemId, tiersByItemId } = useMemo(
    () => computeGiftBoxProbabilities(pool.items),
    [pool.items]
  );

  useEffect(() => {
    return () => {
      pendingRef.current = null;
    };
  }, []);

  const openTargetBox = useCallback(
    (slotId: string, targetBoxes: GiftBoxSlot[], targetRound: number) => {
      const result = runGiftBox(pool);
      const winner = result.selectedItems[0];
      if (!winner) return;

      setLastResult(null);
      setActiveSlotId(slotId);

      if (prefersReducedMotion) {
        pendingRef.current = null;
        setBoxes(
          targetBoxes.map((box) =>
            box.slotId === slotId
              ? { ...box, state: "opened", revealedItem: winner }
              : box
          )
        );
        setPhase("opened");
        setLastResult(result);
        void onPickComplete(result);
        return;
      }

      pendingRef.current = { round: targetRound, slotId, result };
      setBoxes(
        targetBoxes.map((box) =>
          box.slotId === slotId
            ? { ...box, state: "shaking", revealedItem: winner }
            : box
        )
      );
      setPhase("shaking");
    },
    [onPickComplete, pool, prefersReducedMotion]
  );

  const handleSelectBox = useCallback(
    (slotId: string) => {
      if (pool.items.length < 2 || phase !== "ready" || isRecording) return;
      openTargetBox(slotId, boxes, activeRoundRef.current);
    },
    [boxes, isRecording, openTargetBox, phase, pool.items.length]
  );

  const handleAutoOpenBox = useCallback(() => {
    if (
      pool.items.length < 2 ||
      phase === "shaking" ||
      phase === "opening" ||
      isRecording
    ) {
      return;
    }

    const needsFreshBoxes =
      phase !== "ready" || boxes.length !== Math.min(pool.items.length, boxes.length);
    const nextRound = needsFreshBoxes
      ? activeRoundRef.current + 1
      : activeRoundRef.current;
    const targetBoxes = needsFreshBoxes
      ? createSealedGiftBoxes(pool.items, nextRound)
      : boxes;
    if (targetBoxes.length === 0) return;

    if (needsFreshBoxes) {
      activeRoundRef.current = nextRound;
      setRound(nextRound);
    }
    const chosenBox = targetBoxes[pickRandomBoxIndex(targetBoxes.length)];
    openTargetBox(chosenBox.slotId, targetBoxes, nextRound);
  }, [boxes, isRecording, openTargetBox, phase, pool.items]);

  useAutoRunTrigger(autoRunToken, handleAutoOpenBox);

  const handleShakeComplete = useCallback((slotId: string, boxRound: number) => {
    const pending = pendingRef.current;
    if (
      !pending ||
      pending.round !== activeRoundRef.current ||
      pending.round !== boxRound ||
      pending.slotId !== slotId
    ) {
      return;
    }

    setBoxes((current) =>
      current.map((box) =>
        box.slotId === slotId && box.state === "shaking"
          ? { ...box, state: "opening" }
          : box
      )
    );
    setPhase("opening");
  }, []);

  const handleRevealComplete = useCallback(
    (slotId: string, boxRound: number) => {
      const pending = pendingRef.current;
      if (
        !pending ||
        pending.round !== activeRoundRef.current ||
        pending.round !== boxRound ||
        pending.slotId !== slotId
      ) {
        return;
      }

      pendingRef.current = null;
      setBoxes((current) =>
        current.map((box) =>
          box.slotId === slotId && box.state === "opening"
            ? { ...box, state: "opened" }
            : box
        )
      );
      setPhase("opened");
      setLastResult(pending.result);
      void onPickComplete(pending.result);
    },
    [onPickComplete]
  );

  const handleResetBoxes = useCallback(() => {
    if (pool.items.length < 2 || isRecording) return;

    pendingRef.current = null;
    const nextRound = activeRoundRef.current + 1;
    activeRoundRef.current = nextRound;
    setRound(nextRound);
    setBoxes(createSealedGiftBoxes(pool.items, nextRound));
    setActiveSlotId(null);
    setLastResult(null);
    setPhase("ready");
  }, [isRecording, pool.items]);

  return {
    boxes,
    round,
    phase,
    activeSlotId,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    tiersByItemId,
    prefersReducedMotion,
    handleSelectBox,
    handleShakeComplete,
    handleRevealComplete,
    handleResetBoxes,
  };
}
