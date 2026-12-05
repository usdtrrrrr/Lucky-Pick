// modes/plinko/plinko-collisions.ts — Circle, wall, and divider collision solvers for Plinko physics
import type { PlinkoGeometry, PlinkoImpact } from "./plinko.logic";

export interface SimState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const WALL_RESTITUTION = 0.5;
const TANGENT_FRICTION = 0.06;

export function resolveCircleHit(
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

export function resolveWallsAndDividers(
  state: SimState,
  worldW: number,
  slotTopY: number,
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
      if (spd > 18) {
        impacts.push({ pegKey: null, kind: "wall", speed: spd, normalX: 1, normalY: 0 });
      }
    }
  } else if (state.x > worldW - ballRadius) {
    state.x = worldW - ballRadius - 0.02;
    if (state.vx > 0) {
      const spd = state.vx;
      state.vx = -state.vx * WALL_RESTITUTION;
      if (spd > 18) {
        impacts.push({ pegKey: null, kind: "wall", speed: spd, normalX: -1, normalY: 0 });
      }
    }
  }

  const minSep = ballRadius + dividerHalfW;
  if (state.y + minSep < slotTopY) return;

  for (const divX of dividerXs) {
    if (Math.abs(state.x - divX) >= minSep + 0.5) continue;
    const capHit = resolveCircleHit(
      state, ballRadius, divX, slotTopY, dividerHalfW,
      WALL_RESTITUTION, "divider", null, impacts, rng
    );
    if (!capHit && state.y > slotTopY) {
      const dxDiv = state.x - divX;
      if (Math.abs(dxDiv) < minSep) {
        const sign = dxDiv >= 0 ? 1 : -1;
        state.x = divX + sign * (minSep + 0.02);
        if (state.vx * sign < 0) {
          const spd = Math.abs(state.vx);
          state.vx = -state.vx * WALL_RESTITUTION;
          if (spd > 16) {
            impacts.push({ pegKey: null, kind: "divider", speed: spd, normalX: sign, normalY: 0 });
          }
        }
      }
    }
  }
}
