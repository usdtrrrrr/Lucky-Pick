// modes/plinko/plinko-physics.ts — Fixed-timestep 2D Plinko physics scaled to slot count and widths
import {
  computePlinkoGeometry,
  type PlinkoGeometry,
  type PlinkoImpact,
  type PlinkoPeg,
  type PlinkoPhysicsFrame,
  type PlinkoSlot,
} from "./plinko.logic";

import {
  resolveCircleHit,
  resolveWallsAndDividers,
  type SimState,
} from "./plinko-collisions";

export { computePlinkoGeometry };

export const PLINKO_WORLD_W = 640;
export const PLINKO_WORLD_H = 400;
export const PLINKO_BALL_RADIUS = 9;
export const PLINKO_PEG_RADIUS = 4.5;
export const PLINKO_DIVIDER_HALF_W = 1.5;
export const PLINKO_SLOT_TOP_Y = 332;
export const PLINKO_SLOT_FLOOR_Y = 388;
export const PLINKO_FRAME_MS = 1000 / 120;

const SUBSTEPS = 2;
const SUB_DT = 1 / (120 * SUBSTEPS);
const GRAVITY = 980;
const PEG_RESTITUTION = 0.5;
const FLOOR_RESTITUTION = 0.44;
const AIR_DAMPING = 0.9992;
const MAX_SIM_FRAMES = 720;
const EMPTY_IMPACTS: PlinkoImpact[] = [];

export interface PlinkoPrecomputedBoard {
  pegBuckets: Array<{ y: number; pegs: Array<{ key: string; x: number; y: number }> }>;
  dividerXs: number[];
}

export function buildPlinkoPrecomputedBoard(
  pegs: PlinkoPeg[],
  slots: PlinkoSlot[]
): PlinkoPrecomputedBoard {
  const pegRowsByY = new Map<number, Array<{ key: string; x: number; y: number }>>();
  for (const peg of pegs) {
    const px = peg.x * PLINKO_WORLD_W;
    const py = peg.y * PLINKO_WORLD_H;
    const list = pegRowsByY.get(peg.row);
    if (list) list.push({ key: peg.key, x: px, y: py });
    else pegRowsByY.set(peg.row, [{ key: peg.key, x: px, y: py }]);
  }
  return {
    pegBuckets: Array.from(pegRowsByY.values()).map((items) => ({
      y: items[0].y,
      pegs: items,
    })),
    dividerXs: slots.slice(1).map((slot) => slot.startX * PLINKO_WORLD_W),
  };
}

export interface PlinkoSimulationOptions {
  dropXWorld: number;
  initialVx: number;
  pegs: PlinkoPeg[];
  slots: PlinkoSlot[];
  geometry: PlinkoGeometry;
  precomputed?: PlinkoPrecomputedBoard;
  steeringTargetXWorld?: number;
  steeringGain?: number;
  steerStartY?: number;
  rng: () => number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function simulatePlinkoDrop({
  dropXWorld,
  initialVx,
  pegs,
  slots,
  geometry,
  precomputed,
  steeringTargetXWorld,
  steeringGain = 1,
  steerStartY = 208,
  rng,
}: PlinkoSimulationOptions): { frames: PlinkoPhysicsFrame[]; finalXNorm: number } {
  const board = precomputed ?? buildPlinkoPrecomputedBoard(pegs, slots);
  const { pegBuckets, dividerXs } = board;
  const floorBallY = PLINKO_SLOT_FLOOR_Y - geometry.ballRadius;
  const pegHitReach = geometry.ballRadius + geometry.pegRadius + 0.5;

  const state: SimState = {
    x: clamp(dropXWorld, geometry.ballRadius + 1, PLINKO_WORLD_W - geometry.ballRadius - 1),
    y: 22,
    vx: initialVx,
    vy: 24,
  };

  const frames: PlinkoPhysicsFrame[] = [
    { tMs: 0, x: state.x / PLINKO_WORLD_W, y: state.y / PLINKO_WORLD_H, vx: state.vx, vy: state.vy, impacts: EMPTY_IMPACTS },
  ];

  let floorHits = 0;
  let settleTicks = 0;

  for (let frameIdx = 1; frameIdx <= MAX_SIM_FRAMES; frameIdx++) {
    let frameImpacts: PlinkoImpact[] | null = null;
    const sinkImpacts: PlinkoImpact[] = [];

    for (let sub = 0; sub < SUBSTEPS; sub++) {
      state.vy += GRAVITY * SUB_DT;
      if (steeringTargetXWorld !== undefined && state.y >= steerStartY && state.y < PLINKO_SLOT_TOP_Y + 4) {
        const dxTarget = steeringTargetXWorld - state.x;
        const accel = clamp(
          dxTarget * 28 * steeringGain - state.vx * 5.2 * steeringGain,
          -920 * steeringGain,
          920 * steeringGain
        );
        state.vx += accel * SUB_DT;
      }

      state.vx *= AIR_DAMPING;
      state.vy *= AIR_DAMPING;
      state.x += state.vx * SUB_DT;
      state.y += state.vy * SUB_DT;

      resolveWallsAndDividers(
        state, PLINKO_WORLD_W, PLINKO_SLOT_TOP_Y, dividerXs, geometry, sinkImpacts, rng
      );

      for (const bucket of pegBuckets) {
        if (Math.abs(state.y - bucket.y) > pegHitReach) continue;
        for (const peg of bucket.pegs) {
          if (Math.abs(state.x - peg.x) > pegHitReach) continue;
          resolveCircleHit(
            state, geometry.ballRadius, peg.x, peg.y, geometry.pegRadius,
            PEG_RESTITUTION, "peg", peg.key, sinkImpacts, rng
          );
        }
      }

      if (state.y >= floorBallY) {
        state.y = floorBallY;
        if (state.vy > 0) {
          const spd = state.vy;
          if (spd > 28) {
            floorHits += 1;
            sinkImpacts.push({ pegKey: null, kind: "floor", speed: spd, normalX: 0, normalY: -1 });
          }
          state.vy = Math.abs(state.vy * FLOOR_RESTITUTION) < 22 ? 0 : -state.vy * FLOOR_RESTITUTION;
          state.vx *= 0.88;
        }
      }
    }

    if (sinkImpacts.length > 0) frameImpacts = sinkImpacts;

    frames.push({
      tMs: frameIdx * PLINKO_FRAME_MS,
      x: state.x / PLINKO_WORLD_W,
      y: state.y / PLINKO_WORLD_H,
      vx: state.vx,
      vy: state.vy,
      impacts: frameImpacts ?? EMPTY_IMPACTS,
    });

    if (state.y >= floorBallY - 0.8 && floorHits >= 1 && Math.hypot(state.vx, state.vy) < 14) {
      settleTicks += 1;
      if (settleTicks >= 12) break;
    } else {
      settleTicks = 0;
    }
  }

  return { frames, finalXNorm: state.x / PLINKO_WORLD_W };
}
