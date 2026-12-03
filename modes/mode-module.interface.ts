import type { ComponentType } from "react";
import type { DensityTier, ModeDefinition, ModePickResult, Pool } from "@/types";

export interface ModeRendererProps {
  pool: Pool;
  isRecording: boolean;
  densityTier: DensityTier;
  autoRunToken?: number;
  onPickComplete: (result: ModePickResult) => Promise<void>;
}

export interface ModeModule extends ModeDefinition {
  Component: ComponentType<ModeRendererProps>;
}
