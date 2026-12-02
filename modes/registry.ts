import type { ModeId } from "@/types";
import type { ModeModule } from "./mode-module.interface";

const modeRegistry = new Map<ModeId, ModeModule>();

export function registerMode(mode: ModeModule): void {
  modeRegistry.set(mode.id, mode);
}

export function getMode(id: ModeId): ModeModule | undefined {
  return modeRegistry.get(id);
}

export function listModes(): ModeModule[] {
  return Array.from(modeRegistry.values());
}

export function listEnabledModes(): ModeModule[] {
  return listModes().filter((mode) => mode.enabled);
}
