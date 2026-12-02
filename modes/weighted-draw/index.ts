import type { ModeModule } from "../mode-module.interface";
import {
  runWeightedDraw,
  WEIGHTED_DRAW_MODE_ID,
} from "./weighted-draw.logic";
import { WeightedDrawView } from "./WeightedDrawView";

export const weightedDrawMode: ModeModule = {
  id: WEIGHTED_DRAW_MODE_ID,
  name: "Weighted Random Draw",
  description:
    "Selects one or more items with probability proportional to each item's weight.",
  enabled: true,
  supportsWeights: true,
  minItems: 1,
  run: runWeightedDraw,
  Component: WeightedDrawView,
};

export {
  computeItemProbabilities,
  getItemWeight,
  pickOneWeighted,
  runWeightedDraw,
  WEIGHTED_DRAW_MODE_ID,
} from "./weighted-draw.logic";
