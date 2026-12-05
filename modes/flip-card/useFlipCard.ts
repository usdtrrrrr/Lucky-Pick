// modes/flip-card/useFlipCard.ts — Authoritative flip sequence with showcase stage, wave flipDown, riffle shuffle, and reveal
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCelebration, useDramaLevel } from "@/hooks";
import { buildShufflePlan, type ShufflePlan } from "@/lib/pick/shuffle-plan";
import type { ModePickResult, PoolItem } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  computeFlipCardProbabilities,
  createShowcaseCardDeck,
  createFlipRifflePlan,
  pickRandomSlotIndex,
  runFlipCard,
  type FlipCardSlot,
} from "./flip-card.logic";
import { computeFlipCardPacingSchedule, type FlipCardPhase } from "./flip-card-pacing";
import type { UseFlipCardResult } from "./flip-card.types";
import { useFlipCardRipple } from "./useFlipCardRipple";
import { useFlipCardStage } from "./useFlipCardStage";

export type { FlipCardPhase, UseFlipCardResult };

export function useFlipCard({

  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
}: ModeRendererProps): UseFlipCardResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { dramaLevel } = useDramaLevel();
  const { triggerTick } = useCelebration();
  const [round, setRound] = useState(1);
  const [cards, setCards] = useState<FlipCardSlot[]>(() => createShowcaseCardDeck(pool.items, 1));
  const [phase, setPhase] = useState<FlipCardPhase>("ready");
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);
  const [phaseDurations, setPhaseDurations] = useState({ liftDurationMs: 1400, turnDurationMs: 1500 });
  const [shufflePlan, setShufflePlan] = useState<ShufflePlan | null>(null);

  const {
    revealTheRest, isWaving, toggleRevealTheRest, prepareRipple,
    startRippleWave, skipRippleWave, resetRippleWave,
  } = useFlipCardRipple();

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const runIdRef = useRef(0);
  const gridColumnsRef = useRef(4);
  const pendingResultRef = useRef<{ slotId: string; deck: FlipCardSlot[]; result: ModePickResult } | null>(null);

  const { probabilitiesByItemId, totalWeight } = useMemo(
    () => computeFlipCardProbabilities(pool.items),
    [pool.items]
  );

  const setGridColumns = useCallback((columns: number) => {
    if (columns >= 1) gridColumnsRef.current = columns;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => () => { runIdRef.current += 1; clearTimers(); pendingResultRef.current = null; }, [clearTimers]);

  const onFlipDownComplete = useCallback(() => {
    setCards((current) => current.map((c) => ({ ...c, isFlipped: false })));
  }, []);

  const onShuffleComplete = useCallback(() => {
    setShufflePlan(null);
  }, []);

  const {
    stage,
    buttonLabel,
    startFlipSequence,
    handleCardTapAttempt,
    finishRevealToShowcase,
    skipToReady,
  } = useFlipCardStage({

    poolId: pool.id,
    itemCount: pool.items.length,
    reducedMotion: prefersReducedMotion,
    onFlipDownComplete,
    onShuffleComplete,
  });

  const [prevPoolId, setPrevPoolId] = useState(pool.id);
  if (pool.id !== prevPoolId) {
    setPrevPoolId(pool.id);
    setRound(1);
    setCards(createShowcaseCardDeck(pool.items, 1));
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

      const preppedDeck = deck.map((c) => (c.slotId === slotId ? { ...c, isFlipped: false, revealedItem: winner } : c));
      pendingResultRef.current = { slotId, deck: preppedDeck, result };
      setCards(preppedDeck);

      for (const step of pacing.steps) {
        const applyStep = () => {
          setPhase(step.phase);
          if (step.phase === "turning") {
            setCards((curr) => curr.map((c) => (c.slotId === slotId ? { ...c, isFlipped: true } : c)));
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

  const handleSelectCard = useCallback(
    (slotId: string) => {
      if (pool.items.length < 2 || isBusy || isRecording) return;
      if (!handleCardTapAttempt(slotId)) return;
      flipTargetSlot(slotId, cards);
    },
    [cards, flipTargetSlot, handleCardTapAttempt, isBusy, isRecording, pool.items.length]
  );

  const handlePrimaryAction = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    if (stage === "revealed") {
      finishRevealToShowcase();
      const nextRound = round + 1;
      setRound(nextRound);
      setCards(createShowcaseCardDeck(pool.items, nextRound));
      setActiveSlotId(null);
      setLastResult(null);
      setPhase("ready");
      return;
    }

    clearTimers();
    resetRippleWave();
    const { plan: planOpts } = createFlipRifflePlan(cards, pool.items, round, gridColumnsRef.current, prefersReducedMotion);
    const plan = buildShufflePlan(planOpts);
    setShufflePlan(plan);
    for (const tickMs of plan.tickTimesMs) {
      setTimeout(() => triggerTick(), 1200 + tickMs);
    }
    startFlipSequence();
  }, [cards, clearTimers, finishRevealToShowcase, isBusy, isRecording, pool.items, prefersReducedMotion, resetRippleWave, round, stage, startFlipSequence, triggerTick]);


  const skipFlip = useCallback(() => {
    if (stage === "flipDown" || stage === "shuffle") {
      skipToReady();
      setShufflePlan(null);
      setCards((curr) => curr.map((c) => ({ ...c, isFlipped: false })));
      return;
    }
    if (isWaving) {
      skipRippleWave(applyBatchReveal);
      return;
    }
    const pending = pendingResultRef.current;
    if (!pending || !isBusy) return;
    runIdRef.current += 1;
    clearTimers();
    finalizeReveal(pending.slotId, pending.deck, pending.result, true);
  }, [applyBatchReveal, clearTimers, finalizeReveal, isBusy, isWaving, skipRippleWave, skipToReady, stage]);

  const handleAutoRun = useCallback(() => {
    if (pool.items.length < 2 || isBusy || isRecording) return;
    if (stage === "showcase") handlePrimaryAction();
    else if (stage === "ready") {
      const chosen = cards[pickRandomSlotIndex(cards.length)];
      if (chosen) handleSelectCard(chosen.slotId);
    }
  }, [cards, handlePrimaryAction, handleSelectCard, isBusy, isRecording, pool.items.length, stage]);

  useAutoRunTrigger(autoRunToken, handleAutoRun);

  return {
    cards, round, stage, phase, buttonLabel, activeSlotId, lastResult, totalWeight,
    probabilitiesByItemId, liftDurationMs: phaseDurations.liftDurationMs,
    turnDurationMs: phaseDurations.turnDurationMs, prefersReducedMotion, revealTheRest,
    isWaving, shufflePlan, setGridColumns, toggleRevealTheRest, handleSelectCard,
    handlePrimaryAction, skipFlip,
  };
}
