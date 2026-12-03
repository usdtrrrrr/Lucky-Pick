import type { ModeModule } from "../mode-module.interface";
import {
  runSpinWheel,
  SPIN_WHEEL_MODE_ID,
} from "./spin-wheel.logic";
import { SpinWheelView } from "./SpinWheelView";

export const spinWheelMode: ModeModule = {
  id: SPIN_WHEEL_MODE_ID,
  name: "Spin Wheel",
  description:
    "Spins a weighted SVG wheel to a crypto-backed target beneath a fixed top pointer.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runSpinWheel,
  Component: SpinWheelView,
};

export {
  buildWheelSlices,
  createSpinPlan,
  describeSlicePath,
  getSliceIndexAtPointer,
  getSpinItemWeight,
  normalizeDegrees,
  pickWeightedSlice,
  resolveSliceAtRotation,
  runSpinWheel,
  SPIN_WHEEL_MODE_ID,
} from "./spin-wheel.logic";
export type { SpinPlan, WheelSlice } from "./spin-wheel.logic";
