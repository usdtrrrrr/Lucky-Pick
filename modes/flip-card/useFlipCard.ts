"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  computeFlipCardProbabilities,
  createShuffledCardDeck,
  runFlipCard,
  type FlipCardSlot,
} from "./flip-card.logic";

export type FlipCardPhase = "ready" | "flipping" | "revealed";

function pickRandomSlotIndex(length: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % length;
}

export interface UseFlipCardResult {
  cards: FlipCardSlot[];
  round: number;
  phase: FlipCardPhase;
  activeSlotId: string | null;
  lastResult: ModePickResult | null;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  prefersReducedMotion: boolean;
  handleSelectCard: (slotId: string) => void;
  handleFlipAnimationComplete: (slotId: string) => void;
  handleReshuffle: () => void;
}

export function useFlipCard({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseFlipCardResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [round, setRound] = useState(1);
  const [cards, setCards] = useState<FlipCardSlot[]>(() =>
    createShuffledCardDeck(pool.items, 1)
  );
  const [phase, setPhase] = useState<FlipCardPhase>("ready");
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const pendingResultRef = useRef<{
    slotId: string;
    result: ModePickResult;
  } | null>(null);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeFlipCardProbabilities(pool.items),
    [pool.items]
  );

  useEffect(() => {
    return () => {
      pendingResultRef.current = null;
    };
  }, []);

  const handleFlipAnimationComplete = useCallback(
    (slotId: string) => {
      const pending = pendingResultRef.current;
      if (!pending || pending.slotId !== slotId) return;

      pendingResultRef.current = null;
      setPhase("revealed");
      setLastResult(pending.result);
      void onPickComplete(pending.result);
    },
    [onPickComplete]
  );

  const flipTargetSlot = useCallback(
    (slotId: string, deck: FlipCardSlot[]) => {
      const result = runFlipCard(pool);
      const winner = result.selectedItems[0];
      if (!winner) return;

      setLastResult(null);
      setActiveSlotId(slotId);
      setCards(
        deck.map((card) =>
          card.slotId === slotId
            ? { ...card, isFlipped: true, revealedItem: winner }
            : card
        )
      );

      if (prefersReducedMotion) {
        pendingResultRef.current = null;
        setPhase("revealed");
        setLastResult(result);
        void onPickComplete(result);
        return;
      }

      pendingResultRef.current = { slotId, result };
      setPhase("flipping");
    },
    [onPickComplete, pool, prefersReducedMotion]
  );

  const handleSelectCard = useCallback(
    (slotId: string) => {
      if (pool.items.length < 2 || phase !== "ready" || isRecording) return;
      flipTargetSlot(slotId, cards);
    },
    [cards, flipTargetSlot, isRecording, phase, pool.items.length]
  );

  const handleAutoDealAndFlip = useCallback(() => {
    if (pool.items.length < 2 || phase === "flipping" || isRecording) return;

    const needsFreshDeck =
      phase !== "ready" || cards.length !== pool.items.length;
    const nextRound = needsFreshDeck ? round + 1 : round;
    const targetDeck = needsFreshDeck
      ? createShuffledCardDeck(pool.items, nextRound)
      : cards;
    if (targetDeck.length === 0) return;

    if (needsFreshDeck) {
      setRound(nextRound);
    }
    const chosenSlot = targetDeck[pickRandomSlotIndex(targetDeck.length)];
    flipTargetSlot(chosenSlot.slotId, targetDeck);
  }, [cards, flipTargetSlot, isRecording, phase, pool.items, round]);

  useAutoRunTrigger(autoRunToken, handleAutoDealAndFlip);

  const handleReshuffle = useCallback(() => {
    if (pool.items.length < 2 || isRecording) return;

    pendingResultRef.current = null;
    const nextRound = round + 1;
    setRound(nextRound);
    setCards(createShuffledCardDeck(pool.items, nextRound));
    setActiveSlotId(null);
    setLastResult(null);
    setPhase("ready");
  }, [isRecording, pool.items, round]);

  return {
    cards,
    round,
    phase,
    activeSlotId,
    lastResult,
    totalWeight,
    probabilitiesByItemId,
    prefersReducedMotion,
    handleSelectCard,
    handleFlipAnimationComplete,
    handleReshuffle,
  };
}
