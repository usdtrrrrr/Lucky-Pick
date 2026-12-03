// modes/plinko/plinko-physics.ts — Fixed-timestep 2D Plinko physics scaled to slot count and widths
import {
  computePlinkoGeometry,
  type PlinkoGeometry,
  type PlinkoImpact,
  type PlinkoPeg,
  type PlinkoPhysicsFrame,
  type PlinkoSlot,
} from "./plinko.logic";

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
const WALL_RESTITUTION = 0.5;
const FLOOR_RESTITUTION = 0.44;
const TANGENT_FRICTION = 0.06;
const AIR_DAMPING = 0.9992;
const MAX_SIM_FRAMES = 720;

interface SimState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface PlinkoSimulationOptions {
  dropXWorld: number;
  initialVx: number;
  pegs: PlinkoPeg[];
  slots: PlinkoSlot[];
  geometry: PlinkoGeometry;
  steeringTargetXWorld?: number;
  steeringGain?: number;
  steerStartY?: number;
  rng: () => number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function resolveCircleHit(
  state: SimState,
  ballRadius: number,
  cx: number,
  cy: number,
  otherRadius: number,
  restitution: number,
  kind: PlinkoImpact["kind"],
  pegKey: string | null,
  impacts: PlinkoImpact[],
  rng: () => number
): boolean {
  const minDist = ballRadius + otherRadius;
  const dx = state.x - cx;
  const dy = state.y - cy;
  const distSq = dx * dx + dy * dy;
  if (distSq >= minDist * minDist) return false;

  const dist = Math.sqrt(distSq);
  const rx = dist > 1e-6 ? dx / dist : rng() >= 0.5 ? 0.15 : -0.15;
  const ry = dist > 1e-6 ? dy / dist : -1;
  const len = Math.hypot(rx, ry) || 1;
  const nx = rx / len;
  const ny = ry / len;

  state.x = cx + nx * (minDist + 0.02);
  state.y = cy + ny * (minDist + 0.02);

  const vn = state.vx * nx + state.vy * ny;
  if (vn >= 0) return false;

  const speed = -vn;
  const tx = -ny;
  const ty = nx;
  let vt = (state.vx * tx + state.vy * ty) * (1 - TANGENT_FRICTION);
  if (Math.abs(nx) < 0.04 && Math.abs(vt) < 10) {
    vt += (rng() >= 0.5 ? 1 : -1) * 16;
  }

  const vnAfter = -vn * restitution;
  state.vx = vnAfter * nx + vt * tx;
  state.vy = vnAfter * ny + vt * ty;
  if (speed > 14) {
    impacts.push({ pegKey, kind, speed, normalX: nx, normalY: ny });
  }
  return true;
}

function resolveWallsAndDividers(
  state: SimState,
  dividerXs: number[],
  geometry: PlinkoGeometry,
  impacts: PlinkoImpact[],
  rng: () => number
): void {
  const { ballRadius, dividerHalfW } = geometry;
  if (state.x < ballRadius) {
    state.x = ballRadius + 0.02;
    if (state.vx < 0) {
      const spd = -state.vx;
      state.vx = -state.vx * WALL_RESTITUTION;
      if (spd > 18) impacts.push({ pegKey: null, kind: "wall", speed: spd, normalX: 1, normalY: 0 });
    }
  } else if (state.x > PLINKO_WORLD_W - ballRadius) {
    state.x = PLINKO_WORLD_W - ballRadius - 0.02;
    if (state.vx > 0) {
      const spd = state.vx;
      state.vx = -state.vx * WALL_RESTITUTION;
      if (spd > 18) impacts.push({ pegKey: null, kind: "wall", speed: spd, normalX: -1, normalY: 0 });
    }
  }

  for (const divX of dividerXs) {
    const capHit = resolveCircleHit(
      state, ballRadius, divX, PLINKO_SLOT_TOP_Y, dividerHalfW,
      WALL_RESTITUTION, "divider", null, impacts, rng
    );
    if (!capHit && state.y > PLINKO_SLOT_TOP_Y) {
      const minSep = ballRadius + dividerHalfW;
      const dxDiv = state.x - divX;
      if (Math.abs(dxDiv) < minSep) {
        const sign = dxDiv >= 0 ? 1 : -1;
        state.x = divX + sign * (minSep + 0.02);
        if (state.vx * sign < 0) {
          const spd = Math.abs(state.vx);
          state.vx = -state.vx * WALL_RESTITUTION;
          if (spd > 16) impacts.push({ pegKey: null, kind: "divider", speed: spd, normalX: sign, normalY: 0 });
        }
      }
    }
  }
}

export function simulatePlinkoDrop({
  dropXWorld,
  initialVx,
  pegs,
  slots,
  geometry,
  steeringTargetXWorld,
  steeringGain = 1,
  steerStartY = 208,
  rng,
}: PlinkoSimulationOptions): { frames: PlinkoPhysicsFrame[]; finalXNorm: number } {
  const pegWorld = pegs.map((peg) => ({
    key: peg.key,
    x: peg.x * PLINKO_WORLD_W,
    y: peg.y * PLINKO_WORLD_H,
  }));
  const dividerXs = slots.slice(1).map((slot) => slot.startX * PLINKO_WORLD_W);
  const floorBallY = PLINKO_SLOT_FLOOR_Y - geometry.ballRadius;

  const state: SimState = {
    x: clamp(dropXWorld, geometry.ballRadius + 1, PLINKO_WORLD_W - geometry.ballRadius - 1),
    y: 22,
    vx: initialVx,
    vy: 24,
  };

  const frames: PlinkoPhysicsFrame[] = [
    { tMs: 0, x: state.x / PLINKO_WORLD_W, y: state.y / PLINKO_WORLD_H, vx: state.vx, vy: state.vy, impacts: [] },
  ];

  let floorHits = 0;
  let settleTicks = 0;

  for (let frameIdx = 1; frameIdx <= MAX_SIM_FRAMES; frameIdx++) {
    const frameImpacts: PlinkoImpact[] = [];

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

      resolveWallsAndDividers(state, dividerXs, geometry, frameImpacts, rng);

      for (const peg of pegWorld) {
        resolveCircleHit(
          state, geometry.ballRadius, peg.x, peg.y, geometry.pegRadius,
          PEG_RESTITUTION, "peg", peg.key, frameImpacts, rng
        );
      }

      if (state.y >= floorBallY) {
        state.y = floorBallY;
        if (state.vy > 0) {
          const spd = state.vy;
          if (spd > 28) {
            floorHits += 1;
            frameImpacts.push({ pegKey: null, kind: "floor", speed: spd, normalX: 0, normalY: -1 });
          }
          state.vy = Math.abs(state.vy * FLOOR_RESTITUTION) < 22 ? 0 : -state.vy * FLOOR_RESTITUTION;
          state.vx *= 0.88;
        }
      }
    }

    frames.push({
      tMs: frameIdx * PLINKO_FRAME_MS,
      x: state.x / PLINKO_WORLD_W,
      y: state.y / PLINKO_WORLD_H,
      vx: state.vx,
      vy: state.vy,
      impacts: frameImpacts,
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
