import type { ModeModule } from "../mode-module.interface";
import { PLINKO_MODE_ID, runPlinko } from "./plinko.logic";
import { PlinkoView } from "./PlinkoView";

export const plinkoMode: ModeModule = {
  id: PLINKO_MODE_ID,
  name: "Plinko",
  description:
    "Draws a weighted winner first, then drops a ball through staggered pegs with near-misses and a slow last bounce into proportional slots.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runPlinko,
  Component: PlinkoView,
};

export {
  computePlinkoProbabilities,
  getPlinkoItemWeight,
  MAX_PLINKO_SLOTS,
  pickWeightedPlinkoItem,
  PLINKO_MODE_ID,
  PLINKO_PEG_ROWS,
  runPlinko,
  samplePlinkoSlots,
} from "./plinko.logic";
export type {
  PlinkoDropPlan,
  PlinkoImpact,
  PlinkoPeg,
  PlinkoPhysicsFrame,
  PlinkoSlot,
} from "./plinko.logic";
export {
  buildPlinkoPegs,
  createPlinkoDropPlan,
  resolvePlinkoSlotAtX,
} from "./plinko-path";
export {
  PLINKO_BALL_RADIUS,
  PLINKO_DIVIDER_HALF_W,
  PLINKO_FRAME_MS,
  PLINKO_PEG_RADIUS,
  PLINKO_SLOT_FLOOR_Y,
  PLINKO_SLOT_TOP_Y,
  PLINKO_WORLD_H,
  PLINKO_WORLD_W,
  simulatePlinkoDrop,
} from "./plinko-physics";
