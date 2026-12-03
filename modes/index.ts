"use client";

import { createElement } from "react";
import { flipCardMode } from "./flip-card";
import { PickWorkspace as BasePickWorkspace } from "./PickWorkspace";
import { listEnabledModes, registerMode } from "./registry";
import { spinWheelMode } from "./spin-wheel";
import { weightedDrawMode } from "./weighted-draw";

registerMode(weightedDrawMode);
registerMode(spinWheelMode);
registerMode(flipCardMode);

export function PickWorkspace() {
  return createElement(BasePickWorkspace, { modes: listEnabledModes() });
}

export type { ModeModule, ModeRendererProps } from "./mode-module.interface";
export { PickHistoryPanel } from "./PickHistoryPanel";
export {
  getMode,
  listEnabledModes,
  listModes,
  registerMode,
} from "./registry";
export {
  computeFlipCardProbabilities,
  createShuffledCardDeck,
  FLIP_CARD_MODE_ID,
  flipCardMode,
  getFlipCardWeight,
  pickWeightedCardItem,
  runFlipCard,
} from "./flip-card";
export type { FlipCardSlot } from "./flip-card";
export {
  buildWheelSlices,
  createSpinPlan,
  resolveSliceAtRotation,
  runSpinWheel,
  SPIN_WHEEL_MODE_ID,
  spinWheelMode,
} from "./spin-wheel";
export type { SpinPlan, WheelSlice } from "./spin-wheel";
export {
  runWeightedDraw,
  WEIGHTED_DRAW_MODE_ID,
  weightedDrawMode,
} from "./weighted-draw";
