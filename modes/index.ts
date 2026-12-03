"use client";

import { createElement } from "react";
import { flipCardMode } from "./flip-card";
import { giftBoxMode } from "./gift-box";
import { PickWorkspace as BasePickWorkspace } from "./PickWorkspace";
import { listEnabledModes, registerMode } from "./registry";
import { slotMachineMode } from "./slot-machine";
import { spinWheelMode } from "./spin-wheel";
import { weightedDrawMode } from "./weighted-draw";

registerMode(weightedDrawMode);
registerMode(spinWheelMode);
registerMode(flipCardMode);
registerMode(slotMachineMode);
registerMode(giftBoxMode);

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
  computeGiftBoxProbabilities,
  createSealedGiftBoxes,
  getGiftBoxWeight,
  getRarityTierFromShare,
  GIFT_BOX_MODE_ID,
  giftBoxMode,
  pickWeightedGiftItem,
  runGiftBox,
} from "./gift-box";
export type { GiftBoxRarityTier, GiftBoxSlot } from "./gift-box";
export {
  buildInitialReels,
  computeSlotMachineProbabilities,
  createSlotSpinPlan,
  getSlotItemWeight,
  pickWeightedSlotItem,
  resolveAlignedItemAtY,
  runSlotMachine,
  SLOT_MACHINE_MODE_ID,
  SLOT_REEL_COUNT,
  SLOT_REEL_DURATIONS_SEC,
  SLOT_ROW_HEIGHT_PX,
  slotMachineMode,
} from "./slot-machine";
export type { ReelPlan, SlotSpinPlan } from "./slot-machine";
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
