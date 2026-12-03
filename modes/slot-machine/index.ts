import type { ModeModule } from "../mode-module.interface";
import { runSlotMachine, SLOT_MACHINE_MODE_ID } from "./slot-machine.logic";
import { SlotMachineView } from "./SlotMachineView";

export const slotMachineMode: ModeModule = {
  id: SLOT_MACHINE_MODE_ID,
  name: "Slot Machine",
  description:
    "Draws a weighted winner first, then stops three vertical reels sequentially on the matching label.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runSlotMachine,
  Component: SlotMachineView,
};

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
} from "./slot-machine.logic";
export type { ReelPlan, SlotSpinPlan } from "./slot-machine.logic";
