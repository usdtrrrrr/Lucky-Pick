// modes/plinko/plinko-path.ts — Peg layout generator and winner-first Plinko drop planner
import type { Pool } from "@/types";
import {
  buildPlinkoSlots,
  runPlinko,
  secureRandomUnit,
  type PlinkoDropPlan,
  type PlinkoGeometry,
  type PlinkoPeg,
  type PlinkoPhysicsFrame,
  type PlinkoSlot,
} from "./plinko.logic";
import {
  PLINKO_PEG_END_Y,
  PLINKO_PEG_START_Y,
} from "./plinko.types";
import {
  buildPlinkoPrecomputedBoard,
  computePlinkoGeometry,
  PLINKO_FRAME_MS,
  PLINKO_WORLD_W,
  simulatePlinkoDrop,
} from "./plinko-physics";

const MAX_CANDIDATE_DROPS = 240;
const MAX_STEER_RETRIES = 18;
const MIN_START_OFFSET_FRAC = 0.15;
const MAX_START_OFFSET_FRAC = 0.4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export interface PlinkoTrajectoryMetrics {
  pegCollisions: number;
  directionChanges: number;
  lateralSpanNorm: number;
  netLateralNorm: number;
}

export function measurePlinkoTrajectory(
  frames: PlinkoPhysicsFrame[]
): PlinkoTrajectoryMetrics {
  if (frames.length === 0) {
    return { pegCollisions: 0, directionChanges: 0, lateralSpanNorm: 0, netLateralNorm: 0 };
  }

  let pegCollisions = 0;
  let directionChanges = 0;
  let lastSign: -1 | 0 | 1 = 0;
  let minX = frames[0].x;
  let maxX = frames[0].x;

  for (const frame of frames) {
    if (frame.x < minX) minX = frame.x;
    if (frame.x > maxX) maxX = frame.x;
    for (const impact of frame.impacts) {
      if (impact.kind === "peg") pegCollisions += 1;
    }
    const sign: -1 | 0 | 1 = frame.vx > 6 ? 1 : frame.vx < -6 ? -1 : 0;
    if (sign !== 0) {
      if (lastSign !== 0 && sign !== lastSign) directionChanges += 1;
      lastSign = sign;
    }
  }

  return {
    pegCollisions,
    directionChanges,
    lateralSpanNorm: maxX - minX,
    netLateralNorm: Math.abs(frames[frames.length - 1].x - frames[0].x),
  };
}

export function buildPlinkoPegs(geometry: PlinkoGeometry): PlinkoPeg[] {
  const pegs: PlinkoPeg[] = [];
  const rowCount = Math.max(14, geometry.pegRows);
  const rowStepY = (PLINKO_PEG_END_Y - PLINKO_PEG_START_Y) / (rowCount - 1);
  const baseCols = Math.max(6, geometry.pegColsBase);

  const oddMargin = clamp(geometry.oddMarginNorm, 0.02, 0.075);
  const oddPitch = (1 - oddMargin * 2) / baseCols;
  const evenMargin = oddMargin + oddPitch * 0.5;

  for (let row = 0; row < rowCount; row++) {
    const isEven = row % 2 === 0;
    const cols = isEven ? baseCols : baseCols + 1;
    const marginX = isEven ? evenMargin : oddMargin;
    const spanX = 1 - marginX * 2;
    const y = PLINKO_PEG_START_Y + row * rowStepY;

    for (let col = 0; col < cols; col++) {
      const x = cols > 1 ? marginX + (col / (cols - 1)) * spanX : 0.5;
      pegs.push({ key: `r${row}-c${col}`, row, x, y });
    }
  }

  return pegs;
}

export function resolvePlinkoSlotAtX(slots: PlinkoSlot[], x: number): PlinkoSlot | null {
  const clamped = clamp(x, 0, 0.999999);
  for (const slot of slots) {
    if (clamped >= slot.startX && clamped <= slot.endX) return slot;
  }
  return slots[slots.length - 1] ?? null;
}

function didSettleInTargetSlot(
  frames: PlinkoPhysicsFrame[],
  finalXNorm: number,
  slots: PlinkoSlot[],
  winningSlotIndex: number
): boolean {
  const last = frames[frames.length - 1];
  if (!last || last.y < 0.85) return false;
  return resolvePlinkoSlotAtX(slots, finalXNorm)?.slotIndex === winningSlotIndex;
}

export function samplePlinkoStartXWorld(
  targetXWorld: number,
  edgePad: number,
  worldW: number,
  rng: () => number
): number {
  const minDist = MIN_START_OFFSET_FRAC * worldW;
  const maxDist = MAX_START_OFFSET_FRAC * worldW;
  const leftLo = edgePad;
  const leftHi = targetXWorld - minDist;
  const rightLo = targetXWorld + minDist;
  const rightHi = worldW - edgePad;

  const ranges: Array<[number, number]> = [];
  if (leftHi >= leftLo) ranges.push([Math.max(leftLo, targetXWorld - maxDist), leftHi]);
  if (rightHi >= rightLo) ranges.push([rightLo, Math.min(rightHi, targetXWorld + maxDist)]);

  if (ranges.length === 0) {
    const leftSpace = targetXWorld - edgePad;
    const rightSpace = worldW - edgePad - targetXWorld;
    return rightSpace >= leftSpace ? worldW - edgePad : edgePad;
  }

  const chosen = ranges.length === 2 && rng() >= 0.5 ? ranges[1] : ranges[0];
  return chosen[0] + rng() * Math.max(0, chosen[1] - chosen[0]);
}

export function createPlinkoDropPlanForSlot(
  slots: PlinkoSlot[],
  winningSlotIndex: number,
  result: PlinkoDropPlan["result"],
  rng: () => number = secureRandomUnit
): PlinkoDropPlan {
  const geometry = computePlinkoGeometry(slots);
  const pegs = buildPlinkoPegs(geometry);
  const precomputed = buildPlinkoPrecomputedBoard(pegs, slots);
  const targetXWorld = slots[winningSlotIndex].centerX * PLINKO_WORLD_W;
  const edgePad = geometry.ballRadius + 2;

  let chosenFrames: PlinkoPhysicsFrame[] | null = null;
  let fallbackLandedFrames: PlinkoPhysicsFrame[] | null = null;
  let candidatesTried = 0;
  let usedSteeringFallback = false;

  for (let attempt = 0; attempt < MAX_CANDIDATE_DROPS; attempt++) {
    candidatesTried += 1;
    const dropXWorld = samplePlinkoStartXWorld(targetXWorld, edgePad, PLINKO_WORLD_W, rng);
    const towardTarget = targetXWorld >= dropXWorld ? 1 : -1;
    const initialVx = rng() < 0.65 ? towardTarget * (28 + rng() * 112) : (rng() - 0.5) * 230;
    const sim = simulatePlinkoDrop({ dropXWorld, initialVx, pegs, slots, geometry, precomputed, rng });

    if (!didSettleInTargetSlot(sim.frames, sim.finalXNorm, slots, winningSlotIndex)) {
      if (fallbackLandedFrames && attempt >= 80) {
        chosenFrames = fallbackLandedFrames;
        break;
      }
      continue;
    }

    const metrics = measurePlinkoTrajectory(sim.frames);
    const strongTravel = metrics.netLateralNorm >= 0.15 && metrics.lateralSpanNorm >= 0.15;
    const goodQuality =
      metrics.pegCollisions >= 8 && metrics.directionChanges >= 3 && metrics.lateralSpanNorm >= 0.15;

    if (goodQuality && (strongTravel || attempt >= 80)) {
      chosenFrames = sim.frames;
      break;
    }
    if (!fallbackLandedFrames && goodQuality) fallbackLandedFrames = sim.frames;
  }

  if (!chosenFrames && fallbackLandedFrames) chosenFrames = fallbackLandedFrames;

  if (!chosenFrames) {
    usedSteeringFallback = true;
    for (let retry = 0; retry < MAX_STEER_RETRIES; retry++) {
      const dropXWorld = samplePlinkoStartXWorld(targetXWorld, edgePad, PLINKO_WORLD_W, rng);
      const towardTarget = targetXWorld >= dropXWorld ? 1 : -1;
      const sim = simulatePlinkoDrop({
        dropXWorld,
        initialVx: towardTarget * (35 + rng() * 85),
        pegs,
        slots,
        geometry,
        precomputed,
        steeringTargetXWorld: targetXWorld,
        steeringGain: 1.5 + retry * 1.4,
        steerStartY: retry >= 10 ? 228 : 254,
        rng,
      });

      if (didSettleInTargetSlot(sim.frames, sim.finalXNorm, slots, winningSlotIndex) || retry === MAX_STEER_RETRIES - 1) {
        chosenFrames = sim.frames;
        break;
      }
    }
  }

  return {
    result, slots, geometry, winningSlotIndex, pegs,
    frames: chosenFrames ?? [], frameStepMs: PLINKO_FRAME_MS,
    candidatesTried, usedSteeringFallback,
  };
}

export function createPlinkoDropPlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): PlinkoDropPlan {
  const result = runPlinko(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const slots = buildPlinkoSlots(pool.items);
  const winningSlotIndex = Math.max(0, slots.findIndex((s) => s.item.id === winner.id));
  return createPlinkoDropPlanForSlot(slots, winningSlotIndex, result, rng);
}
