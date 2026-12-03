import type { ModeModule } from "../mode-module.interface";
import { DIGIT_ROLLER_MODE_ID, runDigitRoller } from "./digit-roller.logic";
import { DigitRollerView } from "./DigitRollerView";

export const digitRollerMode: ModeModule = {
  id: DIGIT_ROLLER_MODE_ID,
  name: "Digit Roller",
  description:
    "Uniformly draws a number from a range pool and locks odometer reels left to right.",
  enabled: true,
  supportsWeights: false,
  minItems: 1,
  run: runDigitRoller,
  Component: DigitRollerView,
};

export {
  buildDigitSlots,
  createDigitRollPlan,
  DIGIT_ROLLER_FINAL_PAUSE_MS,
  DIGIT_ROLLER_FIRST_LOCK_MS,
  DIGIT_ROLLER_MODE_ID,
  DIGIT_ROLLER_STEP_MS,
  getIdleSlotCount,
  getRemainingRangeItems,
  isRangePoolEligible,
  runDigitRoller,
  runDigitRollerFromItems,
} from "./digit-roller.logic";
export type { DigitRollPlan, DigitSlotPlan } from "./digit-roller.logic";
