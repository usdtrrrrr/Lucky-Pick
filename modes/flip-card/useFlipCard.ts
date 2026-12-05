// modes/flip-card/useFlipCard.ts — Authoritative drama-scaled flip sequence, outward rest ripple, and Skip support
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
import type { ModePickResult, PoolItem } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  computeFlipCardProbabilities,
  createShuffledCardDeck,
  runFlipCard,
  type FlipCardSlot,
} from "./flip-card.logic";
import { computeFlipCardPacingSchedule, type FlipCardPhase } from "./flip-card-pacing";
import { useFlipCardRipple } from "./useFlipCardRipple";

export type { FlipCardPhase };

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
  liftDurationMs: number;
  turnDurationMs: number;
  prefersReducedMotion: boolean;
  revealTheRest: boolean;
  isWaving: boolean;
  setGridColumns: (columns: number) => void;
  toggleRevealTheRest: () => void;
  handleSelectCard: (slotId: string) => void;
  handleReshuffle: () => void;
  skipFlip: () => void;
}

export function useFlipCard({ pool, isRecording, autoRunToken, onPickComplete }: ModeRendererProps): UseFlipCardResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { dramaLevel } = useDramaLevel();
  const [round, setRound] = useState(1);
  const [cards, setCards] = useState<FlipCardSlot[]>(() => createShuffledCardDeck(pool.items, 1));
  const [phase, setPhase] = useState<FlipCardPhase>("ready");
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);
  const [phaseDurations, setPhaseDurations] = useState({ liftDurationMs: 1400, turnDurationMs: 1500 });

  const {
    revealTheRest, isWaving, toggleRevealTheRest, prepareRipple,
    startRippleWave, skipRippleWave, resetRippleWave,
  } = useFlipCardRipple();

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const gridColumnsRef = useRef(4);
  const pendingResultRef = useRef<{ slotId: string; deck: FlipCardSlot[]; result: ModePickResult } | null>(null);

  const { totalWeight, probabilitiesByItemId } = useMemo(() => computeFlipCardProbabilities(pool.items), [pool.items]);

  const setGridColumns = useCallback((columns: number) => {
    if (columns >= 1) gridColumnsRef.current = columns;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => () => { runIdRef.current += 1; clearTimers(); pendingResultRef.current = null; }, [clearTimers]);

  const schedule = useCallback((fn: () => void, delayMs: number, runId: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (runIdRef.current !== runId) return;
      fn();
    }, delayMs);
    timersRef.current.add(id);
  }, []);

  const applyBatchReveal = useCallback((batch: Record<string, PoolItem>) => {
    setCards((current) =>
      current.map((card) => (batch[card.slotId] ? { ...card, isFlipped: true, revealedItem: batch[card.slotId] } : card))
    );
  }, []);

  const finalizeReveal = useCallback(
    (slotId: string, deck: FlipCardSlot[], result: ModePickResult, wasSkipped: boolean) => {
      pendingResultRef.current = null;
      const winner = result.selectedItems[0];
      if (!winner) return;
      const prepared = prepareRipple(slotId, deck, pool.items, winner, gridColumnsRef.current, dramaLevel, prefersReducedMotion, wasSkipped);
      setCards((current) => current.map((c) => (c.slotId === slotId ? { ...c, isFlipped: true, revealedItem: winner } : c)));
      setPhase("revealed");
      const finalResult: ModePickResult = { ...result, presentationDelayMs: prepared.presentationDelayMs };
      setLastResult(finalResult);
      startRippleWave(deck, prepared, wasSkipped || prefersReducedMotion, applyBatchReveal);
      void onPickComplete(finalResult);
    },
    [applyBatchReveal, dramaLevel, onPickComplete, pool.items, prefersReducedMotion, prepareRipple, startRippleWave]
  );

  const flipTargetSlot = useCallback(
    (slotId: string, deck: FlipCardSlot[]) => {
      const result = runFlipCard(pool);
      const winner = result.selectedItems[0];
      if (!winner) return;

      clearTimers();
      resetRippleWave();
      const runId = runIdRef.current + 1;
      runIdRef.current = runId;

      const pacing = computeFlipCardPacingSchedule(dramaLevel, prefersReducedMotion);
      setPhaseDurations({ liftDurationMs: pacing.liftMs, turnDurationMs: pacing.turnMs });
      setLastResult(null);
      setActiveSlotId(slotId);

      if (pacing.totalMs <= 0) {
        finalizeReveal(slotId, deck, result, false);
        return;
      }

      const preppedDeck = deck.map((card) =>
        card.slotId === slotId ? { ...card, isFlipped: false, revealedItem: winner } : card
      );
      pendingResultRef.current = { slotId, deck: preppedDeck, result };
      setCards(preppedDeck);

      for (const step of pacing.steps) {
        const applyStep = () => {
          setPhase(step.phase);
          if (step.phase === "turning") {
            setCards((current) => current.map((c) => (c.slotId === slotId ? { ...c, isFlipped: true } : c)));
          }
        };
        if (step.atMs === 0) applyStep();
        else schedule(applyStep, step.atMs, runId);
      }

      schedule(() => finalizeReveal(slotId, preppedDeck, result, false), pacing.totalMs, runId);
    },
    [clearTimers, dramaLevel, finalizeReveal, pool, prefersReducedMotion, resetRippleWave, schedule]
  );

  const isBusy = phase === "lifting" || phase === "edge-pause" || phase === "turning" || phase === "beat";

  const skipFlip = useCallback(() => {
    if (isWaving) {
      skipRippleWave(applyBatchReveal);
      return;
    }
    const pending = pendingResultRef.current;
    if (!pending || !isBusy) return;
    runIdRef.current += 1;
    clearTimers();
    finalizeReveal(pending.slotId, pending.deck, pending.result, true);
  }, [applyBatchReveal, clearTimers, finalizeReveal, isBusy, isWaving, skipRippleWave]);

  const handleSelectCard = useCallback((slotId: string) => {
    if (pool.items.length < 2 || phase !== "ready" || isRecording) return;
    flipTargetSlot(slotId, cards);
  }, [cards, flipTargetSlot, isRecording, phase, pool.items.length]);

  const handleAutoDealAndFlip = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    const needsFreshDeck = phase !== "ready" || cards.length !== pool.items.length;
    const nextRound = needsFreshDeck ? round + 1 : round;
    const targetDeck = needsFreshDeck ? createShuffledCardDeck(pool.items, nextRound) : cards;
    if (targetDeck.length === 0) return;
    if (needsFreshDeck) setRound(nextRound);
    flipTargetSlot(targetDeck[pickRandomSlotIndex(targetDeck.length)].slotId, targetDeck);
  }, [cards, flipTargetSlot, isBusy, isRecording, phase, pool.items, round]);

  useAutoRunTrigger(autoRunToken, handleAutoDealAndFlip);

  const handleReshuffle = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    runIdRef.current += 1;
    clearTimers();
    resetRippleWave();
    pendingResultRef.current = null;
    const nextRound = round + 1;
    setRound(nextRound);
    setCards(createShuffledCardDeck(pool.items, nextRound));
    setActiveSlotId(null);
    setLastResult(null);
    setPhase("ready");
  }, [clearTimers, isBusy, isRecording, pool.items, resetRippleWave, round]);

  return {
    cards, round, phase, activeSlotId, lastResult, totalWeight, probabilitiesByItemId,
    liftDurationMs: phaseDurations.liftDurationMs, turnDurationMs: phaseDurations.turnDurationMs,
    prefersReducedMotion, revealTheRest, isWaving, setGridColumns, toggleRevealTheRest,
    handleSelectCard, handleReshuffle, skipFlip,
  };
}
