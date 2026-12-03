import type { Pool } from "@/types";
import {
  MAX_PLINKO_SLOTS,
  PLINKO_PEG_ROWS,
  runPlinko,
  samplePlinkoSlots,
  secureRandomUnit,
  type PlinkoDropPlan,
  type PlinkoPeg,
  type PlinkoPhysicsFrame,
  type PlinkoSlot,
} from "./plinko.logic";
import {
  PLINKO_FRAME_MS,
  PLINKO_WORLD_W,
  simulatePlinkoDrop,
} from "./plinko-physics";

const MAX_CANDIDATE_DROPS = 64;
const MAX_STEER_RETRIES = 4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function buildPlinkoPegs(): PlinkoPeg[] {
  const pegs: PlinkoPeg[] = [];
  const startY = 0.16;
  const endY = 0.74;
  const rowStepY = (endY - startY) / (PLINKO_PEG_ROWS - 1);

  for (let row = 0; row < PLINKO_PEG_ROWS; row++) {
    const isEven = row % 2 === 0;
    const cols = isEven ? 9 : 10;
    const marginX = isEven ? 0.08 : 0.04;
    const spanX = 1 - marginX * 2;
    const y = startY + row * rowStepY;

    for (let col = 0; col < cols; col++) {
      const x = marginX + (col / (cols - 1)) * spanX;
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

export function createPlinkoDropPlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): PlinkoDropPlan {
  const result = runPlinko(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const slots = samplePlinkoSlots(pool.items, MAX_PLINKO_SLOTS, winner.id, rng);
  const winningSlotIndex = slots.findIndex((s) => s.item.id === winner.id);
  const winningSlot = slots[winningSlotIndex];
  const pegs = buildPlinkoPegs();

  const targetXWorld = winningSlot.centerX * PLINKO_WORLD_W;
  const slotWidthWorld = Math.max(
    18,
    (winningSlot.endX - winningSlot.startX) * PLINKO_WORLD_W
  );

  let chosenFrames: PlinkoPhysicsFrame[] | null = null;
  let candidatesTried = 0;
  let usedSteeringFallback = false;

  for (let attempt = 0; attempt < MAX_CANDIDATE_DROPS; attempt++) {
    candidatesTried += 1;
    const spread = Math.min(180, slotWidthWorld * 0.55 + attempt * 2.4);
    const dropXWorld = clamp(
      targetXWorld + (rng() - 0.5) * spread,
      26,
      PLINKO_WORLD_W - 26
    );
    const initialVx = (rng() - 0.5) * 44;

    const sim = simulatePlinkoDrop({
      dropXWorld,
      initialVx,
      pegs,
      slots,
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
      const dropXWorld = clamp(
        targetXWorld + (rng() - 0.5) * Math.max(12, slotWidthWorld * 0.35),
        26,
        PLINKO_WORLD_W - 26
      );
      const sim = simulatePlinkoDrop({
        dropXWorld,
        initialVx: (rng() - 0.5) * 20,
        pegs,
        slots,
        steeringTargetXWorld: targetXWorld,
        steeringGain: 1 + retry * 0.85,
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
    winningSlotIndex,
    pegs,
    frames: chosenFrames ?? [],
    frameStepMs: PLINKO_FRAME_MS,
    candidatesTried,
    usedSteeringFallback,
    wasSampled: pool.items.length > MAX_PLINKO_SLOTS,
  };
}
