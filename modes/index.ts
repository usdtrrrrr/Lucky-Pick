"use client";

import { createElement } from "react";
import { clawMachineMode } from "./claw-machine";
import { coinDiceMode } from "./coin-dice";
import { digitRollerMode } from "./digit-roller";
import { duckRaceMode } from "./duck-race";
import { flipCardMode } from "./flip-card";
import { giftBoxMode } from "./gift-box";
import { hotPotatoMode } from "./hot-potato";
import { PickWorkspace as BasePickWorkspace } from "./PickWorkspace";
import { plinkoMode } from "./plinko";
import { listEnabledModes, registerMode } from "./registry";
import { slotMachineMode } from "./slot-machine";
import { spinWheelMode } from "./spin-wheel";
import { teamSplitterMode } from "./team-splitter";
import { weightedDrawMode } from "./weighted-draw";

registerMode(weightedDrawMode);
registerMode(spinWheelMode);
registerMode(flipCardMode);
registerMode(slotMachineMode);
registerMode(giftBoxMode);
registerMode(duckRaceMode);
registerMode(plinkoMode);
registerMode(hotPotatoMode);
registerMode(clawMachineMode);
registerMode(coinDiceMode);
registerMode(teamSplitterMode);
registerMode(digitRollerMode);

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
export { ModeIcon } from "./ModeIcon";
export * from "./claw-machine";
export * from "./coin-dice";
export * from "./digit-roller";
export * from "./duck-race";
export * from "./flip-card";
export * from "./gift-box";
export * from "./hot-potato";
export * from "./plinko";
export * from "./slot-machine";
export * from "./spin-wheel";
export * from "./team-splitter";
export * from "./weighted-draw";
