import type { ModeDefinition, ModeId } from "@/types";

const modeRegistry = new Map<ModeId, ModeDefinition>();

export function registerMode(definition: ModeDefinition): void {
  modeRegistry.set(definition.id, definition);
}

export function getMode(id: ModeId): ModeDefinition | undefined {
  return modeRegistry.get(id);
}

export function listModes(): ModeDefinition[] {
  return Array.from(modeRegistry.values());
}
