# Plinko Interpolated Playback & Impact Effects Report

Timestamp (UTC): `2026-12-03T06-49-54Z`

## Summary
- Replaced linear segment playback with fixed-step interpolated playback (`modes/plinko/usePlinko.ts`) across recorded 120 Hz physics frames so ball motion stays smooth at any refresh rate.
- Added a fading 8-point ball trail, emerald peg flash and damped impact wobble, speed-scaled collision squash/stretch (`modes/plinko/plinko-effects.ts`, `modes/plinko/PlinkoBoard.tsx`), floor settle bounce inside the slot, and impact-speed-scaled tick pitch and volume via `useCelebration` (`lib/effects/sound-synth.ts`, `hooks/useCelebration.ts`).
- Respects `prefers-reduced-motion` by jumping straight to the settled position and firing completion directly.

## Lint Output (`npm run lint`)

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

(Exited with code 0, zero warnings or errors.)

## Build Output (`npm run build`)

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 84ms
  Creating an optimized production build ...
✓ Compiled successfully in 3.9s
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5)
  Generating static pages using 1 worker (2/5)
  Generating static pages using 1 worker (3/5)
✓ Generating static pages using 1 worker (5/5) in 448ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

## Line Counts (`modes/plinko/`)

```text
  174 modes/plinko/PlinkoBoard.tsx
   77 modes/plinko/PlinkoOddsList.tsx
  185 modes/plinko/PlinkoView.tsx
   49 modes/plinko/index.ts
   94 modes/plinko/plinko-effects.ts
  159 modes/plinko/plinko-path.ts
  231 modes/plinko/plinko-physics.ts
  240 modes/plinko/plinko.logic.ts
  226 modes/plinko/usePlinko.ts
 1435 total
```

## Full Contents of `modes/plinko/usePlinko.ts`

```ts
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TickToneOptions } from "@/lib/effects";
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

export type PlinkoPhase = "ready" | "dropping" | "landed";
export type { PlinkoBallSquash, PlinkoPegEffect, PlinkoTrailPoint };

export interface UsePlinkoOptions extends ModeRendererProps {
  onTick?: (options?: TickToneOptions) => void;
}

export interface UsePlinkoResult {
  phase: PlinkoPhase;
  slots: PlinkoSlot[];
  pegs: PlinkoPeg[];
  ballPos: { x: number; y: number } | null;
  trail: PlinkoTrailPoint[];
  pegEffects: Record<string, PlinkoPegEffect>;
  ballSquash: PlinkoBallSquash | null;
  isSlowLastBounce: boolean;
  wasSampled: boolean;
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

  const previewSlots = useMemo(() => {
    const rng = createDeterministicRng(
      `${pool.id}:${pool.items.map((i) => i.id).join(",")}`
    );
    return samplePlinkoSlots(pool.items, MAX_PLINKO_SLOTS, undefined, rng);
  }, [pool.id, pool.items]);

  const pegs = useMemo(() => buildPlinkoPegs(), []);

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

  const slots = activePlan?.slots ?? previewSlots;

  return {
    phase,
    slots,
    pegs,
    ballPos,
    trail,
    pegEffects,
    ballSquash,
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
```
