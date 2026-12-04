// modes/plinko/plinko-playback.ts — Hook types and RAF physics playback runner for Plinko
import type { MutableRefObject } from "react";
import type { TickToneOptions } from "@/lib/effects";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import type {
  PlinkoDropPlan,
  PlinkoGeometry,
  PlinkoPeg,
  PlinkoSlot,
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

export type PlinkoPhase = "ready" | "dropping" | "landed";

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

interface PlaybackCallbacks {
  plan: PlinkoDropPlan;
  runId: number;
  runIdRef: MutableRefObject<number>;
  rafRef: MutableRefObject<number | null>;
  onTickRef: MutableRefObject<((options?: TickToneOptions) => void) | undefined>;
  setTrail: (trail: PlinkoTrailPoint[]) => void;
  setBallPos: (pos: { x: number; y: number } | null) => void;
  setIsSlowLastBounce: (slow: boolean) => void;
  setPegEffects: (effects: Record<string, PlinkoPegEffect>) => void;
  setBallSquash: (squash: PlinkoBallSquash | null) => void;
  setPhase: (phase: PlinkoPhase) => void;
  setLastResult: (result: ModePickResult) => void;
  onPickComplete: (result: ModePickResult) => Promise<void>;
}

export function startPlinkoPlayback({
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
}: PlaybackCallbacks): void {
  const lastFrame = plan.frames[plan.frames.length - 1];
  if (!lastFrame) return;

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
}
