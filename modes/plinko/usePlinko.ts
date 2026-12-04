// modes/plinko/usePlinko.ts — Interpolated physics playback and state hook for Plinko
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ModePickResult } from "@/types";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildPlinkoSlots,
  computePlinkoProbabilities,
  type PlinkoDropPlan,
} from "./plinko.logic";
import type {
  PlinkoBallSquash,
  PlinkoPegEffect,
  PlinkoTrailPoint,
} from "./plinko-effects";
import { buildPlinkoPegs, createPlinkoDropPlan } from "./plinko-path";
import { computePlinkoGeometry } from "./plinko-physics";
import {
  startPlinkoPlayback,
  type PlinkoPhase,
  type UsePlinkoOptions,
  type UsePlinkoResult,
} from "./plinko-playback";

export type {
  PlinkoBallSquash,
  PlinkoPegEffect,
  PlinkoPhase,
  PlinkoTrailPoint,
  UsePlinkoOptions,
  UsePlinkoResult,
};

export function usePlinko({
  pool,
  isRecording,
  autoRunToken,
  onPickComplete,
  onTick,
}: UsePlinkoOptions): UsePlinkoResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<PlinkoPhase>("ready");
  const [activePlan, setActivePlan] = useState<PlinkoDropPlan | null>(null);
  const [ballPos, setBallPos] = useState<{ x: number; y: number } | null>(null);
  const [trail, setTrail] = useState<PlinkoTrailPoint[]>([]);
  const [pegEffects, setPegEffects] = useState<Record<string, PlinkoPegEffect>>({});
  const [ballSquash, setBallSquash] = useState<PlinkoBallSquash | null>(null);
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
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computePlinkoProbabilities(pool.items),
    [pool.items]
  );

  const previewSlots = useMemo(() => buildPlinkoSlots(pool.items), [pool.items]);
  const previewGeometry = useMemo(
    () => computePlinkoGeometry(previewSlots),
    [previewSlots]
  );
  const previewPegs = useMemo(
    () => buildPlinkoPegs(previewGeometry),
    [previewGeometry]
  );

  const dropBall = useCallback(() => {
    if (pool.items.length < 2 || phase === "dropping" || isRecording) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createPlinkoDropPlan(pool);
    setActivePlan(plan);
    setLastResult(null);
    setTrail([]);
    setPegEffects({});
    setBallSquash(null);
    setIsSlowLastBounce(false);

    const lastFrame = plan.frames[plan.frames.length - 1];
    if (!lastFrame) return;

    if (prefersReducedMotion || plan.frames.length < 2) {
      setBallPos({ x: lastFrame.x, y: lastFrame.y });
      setPhase("landed");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
      return;
    }

    setPhase("dropping");
    startPlinkoPlayback({
      plan,
      runId,
      runIdRef,
      rafRef,
      onTickRef,
      setTrail,
      setBallPos,
      setIsSlowLastBounce,
      setPegEffects,
      setBallSquash,
      setPhase,
      setLastResult,
      onPickComplete,
    });
  }, [isRecording, onPickComplete, phase, pool, prefersReducedMotion]);

  useAutoRunTrigger(autoRunToken, dropBall);

  const slots = activePlan?.slots ?? previewSlots;
  const geometry = activePlan?.geometry ?? previewGeometry;
  const pegs = activePlan?.pegs ?? previewPegs;

  return {
    phase,
    slots,
    geometry,
    pegs,
    ballPos,
    trail,
    pegEffects,
    ballSquash,
    isSlowLastBounce,
    totalWeight,
    probabilitiesByItemId,
    lastResult,
    prefersReducedMotion,
    dropBall,
  };
}
