import type { ModeModule } from "../mode-module.interface";
import { CLAW_MACHINE_MODE_ID, runClawMachine } from "./claw-machine.logic";
import { ClawMachineView } from "./ClawMachineView";

export const clawMachineMode: ModeModule = {
  id: CLAW_MACHINE_MODE_ID,
  name: "Claw Machine",
  description:
    "Drifts across prize capsules, descends to grip the weighted winner with occasional slip suspense, and delivers it to the chute.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runClawMachine,
  Component: ClawMachineView,
};

export {
  CHUTE_X_PERCENT,
  CLAW_MACHINE_MODE_ID,
  CLAW_SLIP_PROBABILITY,
  computeClawProbabilities,
  createClawPlan,
  getClawItemWeight,
  MAX_CLAW_CAPSULES,
  pickWeightedClawItem,
  runClawMachine,
  sampleClawCapsules,
} from "./claw-machine.logic";
export type { ClawCapsule, ClawMachinePlan } from "./claw-machine.logic";
