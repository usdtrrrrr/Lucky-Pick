"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import {
  computePlinkoProbabilities,
  createDeterministicRng,
  MAX_PLINKO_SLOTS,
  samplePlinkoSlots,
  type PlinkoDropPlan,
  type PlinkoPeg,
  type PlinkoSlot,
} from "./plinko.logic";
import { buildPlinkoPegs, createPlinkoDropPlan } from "./plinko-path";

export type PlinkoPhase = "ready" | "dropping" | "landed";

export interface UsePlinkoOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UsePlinkoResult {
  phase: PlinkoPhase;
  slots: PlinkoSlot[];
  pegs: PlinkoPeg[];
  ballPos: { x: number; y: number } | null;
  activePegKey: string | null;
  isSlowLastBounce: boolean;
  wasSampled: boolean;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  dropBall: () => void;
}

export function usePlinko({
  pool,
  isRecording,
  onPickComplete,
  onTick,
}: UsePlinkoOptions): UsePlinkoResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<PlinkoPhase>("ready");
  const [activePlan, setActivePlan] = useState<PlinkoDropPlan | null>(null);
  const [ballPos, setBallPos] = useState<{ x: number; y: number } | null>(null);
  const [activePegKey, setActivePegKey] = useState<string | null>(null);
  const [isSlowLastBounce, setIsSlowLastBounce] = useState(false);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const rafRef = useRef<number | null>(null);
  const runIdRef = useRef(0);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computePlinkoProbabilities(pool.items),
    [pool.items]
  );

  const previewSlots = useMemo(() => {
    const rng = createDeterministicRng(
      `${pool.id}:${pool.items.map((i) => i.id).join(",")}`
    );
    return samplePlinkoSlots(pool.items, MAX_PLINKO_SLOTS, undefined, rng);
  }, [pool.id, pool.items]);

  const pegs = useMemo(() => buildPlinkoPegs(), []);

  const dropBall = useCallback(() => {
    if (pool.items.length < 2 || phase === "dropping" || isRecording) {
      return;
    }

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createPlinkoDropPlan(pool);
    setActivePlan(plan);
    setLastResult(null);
    setActivePegKey(null);
    setIsSlowLastBounce(false);

    const lastSegment = plan.segments[plan.segments.length - 1];
    if (prefersReducedMotion) {
      setBallPos({ x: lastSegment.toX, y: lastSegment.toY });
      setPhase("landed");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    setPhase("dropping");
    let segIndex = 0;
    let segStart = performance.now();

    const step = (now: number) => {
      if (runIdRef.current !== runId) return;

      const segment = plan.segments[segIndex];
      const elapsed = now - segStart;
      const t = Math.min(1, elapsed / segment.durationMs);
      const easedT = segment.isFinalBounce ? 1 - Math.pow(1 - t, 2.1) : t;

      const x = segment.fromX + (segment.toX - segment.fromX) * easedT;
      const baseY = segment.fromY + (segment.toY - segment.fromY) * easedT;
      const arcOffset = Math.sin(easedT * Math.PI) * segment.arcLift;
      setBallPos({ x, y: baseY - arcOffset });
      setIsSlowLastBounce(segment.isFinalBounce);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
        return;
      }

      if (segment.pegKey) {
        setActivePegKey(segment.pegKey);
        onTickRef.current?.();
      }

      if (segIndex + 1 < plan.segments.length) {
        segIndex += 1;
        segStart = now;
        rafRef.current = window.requestAnimationFrame(step);
        return;
      }

      rafRef.current = null;
      setActivePegKey(null);
      setIsSlowLastBounce(false);
      setPhase("landed");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [isRecording, onPickComplete, phase, pool, prefersReducedMotion]);

  const slots = activePlan?.slots ?? previewSlots;

  return {
    phase,
    slots,
    pegs,
    ballPos,
    activePegKey,
    isSlowLastBounce,
    wasSampled: activePlan
      ? activePlan.wasSampled
      : pool.items.length > MAX_PLINKO_SLOTS,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    dropBall,
  };
}
