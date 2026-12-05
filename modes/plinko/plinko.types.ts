// modes/plinko/plinko.types.ts — Shared constants and TypeScript interfaces for Plinko
import type { ModePickResult, PoolItem } from "@/types";

export const PLINKO_MODE_ID = "plinko";
export const PLINKO_PEG_ROWS = 14;
export const PLINKO_PEG_START_Y = 0.12;
export const PLINKO_PEG_END_Y = 0.77;

export const PLINKO_COLORS: readonly string[] = [
  "#10b981",
  "#0ea5e9",
  "#f59e0b",
  "#e11d48",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#ec4899",
  "#84cc16",
  "#06b6d4",
  "#eab308",
];

export interface PlinkoSlot {
  slotIndex: number;
  item: PoolItem;
  weight: number;
  poolProbability: number;
  widthFraction: number;
  startX: number;
  endX: number;
  centerX: number;
  accentHex: string;
}

export interface PlinkoGeometry {
  ballRadius: number;
  pegRadius: number;
  dividerHalfW: number;
  pegRows: number;
  pegColsBase: number;
  pegSpacingX: number;
  oddMarginNorm: number;
  minSlotWidthWorld: number;
}

export interface PlinkoPeg {
  key: string;
  row: number;
  x: number;
  y: number;
}

export interface PlinkoImpact {
  pegKey: string | null;
  kind: "peg" | "wall" | "divider" | "floor";
  speed: number;
  normalX: number;
  normalY: number;
}

export interface PlinkoPhysicsFrame {
  tMs: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  impacts: PlinkoImpact[];
}

export interface PlinkoDropPlan {
  result: ModePickResult;
  slots: PlinkoSlot[];
  geometry: PlinkoGeometry;
  winningSlotIndex: number;
  pegs: PlinkoPeg[];
  frames: PlinkoPhysicsFrame[];
  frameStepMs: number;
  candidatesTried: number;
  usedSteeringFallback: boolean;
}
