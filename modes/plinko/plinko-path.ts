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
  computePlinkoGeometry,
  PLINKO_FRAME_MS,
  PLINKO_WORLD_W,
  simulatePlinkoDrop,
} from "./plinko-physics";

const MAX_CANDIDATE_DROPS = 64;
const MAX_STEER_RETRIES = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function buildPlinkoPegs(geometry: PlinkoGeometry): PlinkoPeg[] {
  const pegs: PlinkoPeg[] = [];
  const startY = 0.16;
  const endY = 0.74;
  const rowCount = Math.max(2, geometry.pegRows);
  const rowStepY = (endY - startY) / (rowCount - 1);
  const baseCols = Math.max(6, geometry.pegColsBase);

  const minWallClearancePx = geometry.ballRadius * 2.4 + geometry.pegRadius + 4;
  const oddMargin = clamp(minWallClearancePx / PLINKO_WORLD_W, 0.025, 0.065);
  const oddPitch = (1 - oddMargin * 2) / baseCols;
  const evenMargin = oddMargin + oddPitch * 0.5;

  for (let row = 0; row < rowCount; row++) {
    const isEven = row % 2 === 0;
    const cols = isEven ? baseCols : baseCols + 1;
    const marginX = isEven ? evenMargin : oddMargin;
    const spanX = 1 - marginX * 2;
    const y = startY + row * rowStepY;

    for (let col = 0; col < cols; col++) {
      const x = cols > 1 ? marginX + (col / (cols - 1)) * spanX : 0.5;
      pegs.push({ key: `r${row}-c${col}`, row, x, y });
    }
  }

  return pegs;
}

export function resolvePlinkoSlotAtX(
  slots: PlinkoSlot[],
  x: number
): PlinkoSlot | null {
  const clamped = clamp(x, 0, 0.999999);
  for (const slot of slots) {
    if (clamped >= slot.startX && clamped <= slot.endX) {
      return slot;
    }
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
  if (!last || last.y < 0.85) {
    return false;
  }
  const landedSlot = resolvePlinkoSlotAtX(slots, finalXNorm);
  return landedSlot?.slotIndex === winningSlotIndex;
}

export function createPlinkoDropPlanForSlot(
  slots: PlinkoSlot[],
  winningSlotIndex: number,
  result: PlinkoDropPlan["result"],
  rng: () => number = secureRandomUnit
): PlinkoDropPlan {
  const geometry = computePlinkoGeometry(slots);
  const pegs = buildPlinkoPegs(geometry);
  const winningSlot = slots[winningSlotIndex];

  const targetXWorld = winningSlot.centerX * PLINKO_WORLD_W;
  const slotWidthWorld = Math.max(
    6,
    (winningSlot.endX - winningSlot.startX) * PLINKO_WORLD_W
  );
  const edgePad = geometry.ballRadius + 2;

  let chosenFrames: PlinkoPhysicsFrame[] | null = null;
  let candidatesTried = 0;
  let usedSteeringFallback = false;

  for (let attempt = 0; attempt < MAX_CANDIDATE_DROPS; attempt++) {
    candidatesTried += 1;
    const spread = Math.min(180, Math.max(14, slotWidthWorld * 0.65) + attempt * 2.2);
    const dropXWorld = clamp(
      targetXWorld + (rng() - 0.5) * spread,
      edgePad,
      PLINKO_WORLD_W - edgePad
    );
    const initialVx = (rng() - 0.5) * 44;

    const sim = simulatePlinkoDrop({
      dropXWorld,
      initialVx,
      pegs,
      slots,
      geometry,
      rng,
    });

    if (didSettleInTargetSlot(sim.frames, sim.finalXNorm, slots, winningSlotIndex)) {
      chosenFrames = sim.frames;
      break;
    }
  }

  if (!chosenFrames) {
    usedSteeringFallback = true;
    for (let retry = 0; retry < MAX_STEER_RETRIES; retry++) {
      const jitter = retry >= 6 ? 2 : Math.max(4, Math.min(20, slotWidthWorld * 0.35));
      const dropXWorld = clamp(
        targetXWorld + (rng() - 0.5) * jitter,
        edgePad,
        PLINKO_WORLD_W - edgePad
      );
      const sim = simulatePlinkoDrop({
        dropXWorld,
        initialVx: (rng() - 0.5) * (retry >= 6 ? 6 : 16),
        pegs,
        slots,
        geometry,
        steeringTargetXWorld: targetXWorld,
        steeringGain: 1.2 + retry * 1.35,
        steerStartY: retry >= 4 ? 150 : 204,
        rng,
      });

      if (
        didSettleInTargetSlot(sim.frames, sim.finalXNorm, slots, winningSlotIndex) ||
        retry === MAX_STEER_RETRIES - 1
      ) {
        chosenFrames = sim.frames;
        break;
      }
    }
  }

  return {
    result,
    slots,
    geometry,
    winningSlotIndex,
    pegs,
    frames: chosenFrames ?? [],
    frameStepMs: PLINKO_FRAME_MS,
    candidatesTried,
    usedSteeringFallback,
  };
}

export function createPlinkoDropPlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): PlinkoDropPlan {
  const result = runPlinko(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const slots = buildPlinkoSlots(pool.items);
  const winningSlotIndex = Math.max(
    0,
    slots.findIndex((s) => s.item.id === winner.id)
  );
  return createPlinkoDropPlanForSlot(slots, winningSlotIndex, result, rng);
}
