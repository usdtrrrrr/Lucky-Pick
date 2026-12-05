// modes/plinko/usePlinko.ts — Paced Plinko physics playback hook with drama scaling and Skip
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDramaLevel } from "@/hooks";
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
import { computePlinkoPlaybackSchedule } from "./plinko-pacing";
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
  const { dramaLevel, prefersReducedMotion } = useDramaLevel();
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
  const activePlanRef = useRef<PlinkoDropPlan | null>(null);
  const onTickRef = useRef(onTick);
  const onPickCompleteRef = useRef(onPickComplete);

  useEffect(() => {
    onTickRef.current = onTick;
    onPickCompleteRef.current = onPickComplete;
  }, [onPickComplete, onTick]);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      activePlanRef.current = null;
      stopRaf();
    };
  }, [stopRaf]);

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

  const finalizeDrop = useCallback(
    (plan: PlinkoDropPlan) => {
      runIdRef.current += 1;
      stopRaf();
      activePlanRef.current = null;
      const lastFrame = plan.frames[plan.frames.length - 1];
      if (lastFrame) {
        setBallPos({ x: lastFrame.x, y: lastFrame.y });
      }
      setTrail([]);
      setPegEffects({});
      setBallSquash(null);
      setIsSlowLastBounce(false);
      setPhase("landed");
      setLastResult(plan.result);
      void onPickCompleteRef.current(plan.result);
    },
    [stopRaf]
  );

  const skipDrop = useCallback(() => {
    const plan = activePlanRef.current;
    if (!plan) return;
    finalizeDrop(plan);
  }, [finalizeDrop]);

  const dropBall = useCallback(() => {
    if (
      pool.items.length < 2 ||
      phase === "dropping" ||
      phase === "settling" ||
      isRecording
    ) {
      return;
    }
    stopRaf();

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const plan = createPlinkoDropPlan(pool);
    const schedule = computePlinkoPlaybackSchedule(
      plan,
      dramaLevel,
      prefersReducedMotion
    );
    activePlanRef.current = plan;
    setActivePlan(plan);
    setLastResult(null);
    setTrail([]);
    setPegEffects({});
    setBallSquash(null);
    setIsSlowLastBounce(false);

    const lastFrame = plan.frames[plan.frames.length - 1];
    if (!lastFrame) return;

    if (schedule.totalPlaybackMs <= 0 || plan.frames.length < 2) {
      finalizeDrop(plan);
      return;
    }

    setPhase("dropping");
    startPlinkoPlayback({
      plan,
      schedule,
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
      onFinalize: finalizeDrop,
    });
  }, [
    dramaLevel,
    finalizeDrop,
    isRecording,
    phase,
    pool,
    prefersReducedMotion,
    stopRaf,
  ]);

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
    skipDrop,
  };
}
