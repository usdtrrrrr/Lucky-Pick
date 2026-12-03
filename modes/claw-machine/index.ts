// modes/claw-machine/index.ts — Public registration and exports for Claw Machine mode
import type { ModeModule } from "../mode-module.interface";
import { CLAW_MACHINE_MODE_ID, runClawMachine } from "./claw-machine.logic";
import { ClawMachineView } from "./ClawMachineView";

export const clawMachineMode: ModeModule = {
  id: CLAW_MACHINE_MODE_ID,
  name: "Claw Machine",
  description:
    "Packs every item into a prize capsule pile, grips the weighted winner with occasional slip suspense, and delivers it to the chute.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runClawMachine,
  Component: ClawMachineView,
};

export {
  CAPSULE_COLORS,
  CHUTE_X_PERCENT,
  CLAW_MACHINE_MODE_ID,
  CLAW_SLIP_PROBABILITY,
  computeClawCapsulePile,
  computeClawProbabilities,
  createClawPlan,
  getClawItemWeight,
  pickWeightedClawItem,
  runClawMachine,
} from "./claw-machine.logic";
export type {
  ClawCabinetLayout,
  ClawCapsule,
  ClawCapsulePlacement,
  ClawMachinePlan,
} from "./claw-machine.logic";
