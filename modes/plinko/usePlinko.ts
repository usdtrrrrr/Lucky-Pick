// modes/plinko/usePlinko.ts — Interpolated physics playback and state hook for Plinko
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TickToneOptions } from "@/lib/effects";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import { useAutoRunTrigger } from "../useAutoRunTrigger";
import {
  buildPlinkoSlots,
  computePlinkoProbabilities,
  type PlinkoDropPlan,
  type PlinkoGeometry,
  type PlinkoPeg,
  type PlinkoSlot,
} from "./plinko.logic";
import {
  collectPegEffects,
  createSquashFromImpact,
  evaluateBallSquash,
  normalizeImpactSpeed,
  type ActivePegEntry,
  type ActiveSquashEntry,
  type PlinkoBallSquash,
  type PlinkoPegEffect,
  type PlinkoTrailPoint,
} from "./plinko-effects";
import { buildPlinkoPegs, createPlinkoDropPlan } from "./plinko-path";
import { computePlinkoGeometry } from "./plinko-physics";

export type PlinkoPhase = "ready" | "dropping" | "landed";
export type { PlinkoBallSquash, PlinkoPegEffect, PlinkoTrailPoint };

export interface UsePlinkoOptions extends ModeRendererProps {
  onTick?: (options?: TickToneOptions) => void;
}

export interface UsePlinkoResult {
  phase: PlinkoPhase;
  slots: PlinkoSlot[];
  geometry: PlinkoGeometry;
  pegs: PlinkoPeg[];
  ballPos: { x: number; y: number } | null;
  trail: PlinkoTrailPoint[];
  pegEffects: Record<string, PlinkoPegEffect>;
  ballSquash: PlinkoBallSquash | null;
  isSlowLastBounce: boolean;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  prefersReducedMotion: boolean;
  dropBall: () => void;
}

const TRAIL_MAX_POINTS = 8;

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
    const totalDuration = lastFrame.tMs;
    const trailBuffer: PlinkoTrailPoint[] = [];
    const activePegs = new Map<string, ActivePegEntry>();
    let squashEntry: ActiveSquashEntry | null = null;
    let simTimeMs = 0;
    let lastNow = performance.now();
    let processedFrame = 0;

    const step = (now: number) => {
      if (runIdRef.current !== runId) return;

      const deltaMs = Math.min(50, Math.max(0, now - lastNow));
      lastNow = now;
      simTimeMs = Math.min(totalDuration, simTimeMs + deltaMs);

      const exactIdx = simTimeMs / plan.frameStepMs;
      const idxA = Math.min(plan.frames.length - 1, Math.floor(exactIdx));
      const idxB = Math.min(plan.frames.length - 1, idxA + 1);
      const alpha = idxB > idxA ? exactIdx - idxA : 0;

      const fA = plan.frames[idxA];
      const fB = plan.frames[idxB];
      const x = fA.x + (fB.x - fA.x) * alpha;
      const y = fA.y + (fB.y - fA.y) * alpha;

      for (let i = processedFrame + 1; i <= idxA; i++) {
        for (const impact of plan.frames[i].impacts) {
          const normSpeed = normalizeImpactSpeed(impact.speed);
          onTickRef.current?.({
            pitchScale: 0.78 + normSpeed * 0.75,
            volumeScale: 0.35 + normSpeed * 0.85,
          });
          squashEntry = createSquashFromImpact(impact, simTimeMs);
          if (impact.pegKey) {
            activePegs.set(impact.pegKey, {
              startedAt: simTimeMs,
              strength: 0.4 + normSpeed * 0.6,
              dx: -impact.normalX,
              dy: -impact.normalY,
            });
          }
        }
      }
      processedFrame = Math.max(processedFrame, idxA);

      trailBuffer.push({ x, y });
      if (trailBuffer.length > TRAIL_MAX_POINTS) trailBuffer.shift();
      setTrail([...trailBuffer]);
      setBallPos({ x, y });
      setIsSlowLastBounce(y > 0.8);
      setPegEffects(collectPegEffects(activePegs, simTimeMs));

      const evaluatedSquash = evaluateBallSquash(squashEntry, simTimeMs);
      squashEntry = evaluatedSquash.active;
      setBallSquash(evaluatedSquash.render);

      if (simTimeMs < totalDuration) {
        rafRef.current = window.requestAnimationFrame(step);
        return;
      }

      rafRef.current = null;
      setBallPos({ x: lastFrame.x, y: lastFrame.y });
      setTrail([]);
      setPegEffects({});
      setBallSquash(null);
      setIsSlowLastBounce(false);
      setPhase("landed");
      setLastResult(plan.result);
      void onPickComplete(plan.result);
    };

    rafRef.current = window.requestAnimationFrame(step);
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
