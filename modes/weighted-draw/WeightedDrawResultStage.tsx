// modes/weighted-draw/WeightedDrawResultStage.tsx — Lottery blower stage wrapper for Weighted Draw
"use client";

import type { ArtDetailLevel, ModePickResult, PoolItem } from "@/types";
import { LotteryBlowerStage } from "./LotteryBlowerStage";
import type { WeightedDrawPhaseDurations } from "./useWeightedDraw";
import type { WeightedDrawPhase } from "./weighted-draw-pacing";

interface WeightedDrawResultStageProps {
  items: PoolItem[];
  phase: WeightedDrawPhase;
  isRolling: boolean;
  phaseDurations: WeightedDrawPhaseDurations;
  previewLabel: string | null;
  lastResult: ModePickResult | null;
  detail: ArtDetailLevel;
  prefersReducedMotion: boolean;
}

export function WeightedDrawResultStage({
  items,
  phase,
  isRolling,
  phaseDurations,
  previewLabel,
  lastResult,
  detail,
  prefersReducedMotion,
}: WeightedDrawResultStageProps) {
  return (
    <div className="bg-transparent px-5 py-6">
      <LotteryBlowerStage
        items={items}
        phase={phase}
        isRolling={isRolling}
        tubeRiseMs={phaseDurations.tubeRiseMs}
        nameplateFlipMs={phaseDurations.nameplateFlipMs}
        previewLabel={previewLabel}
        lastResult={lastResult}
        detail={detail}
        prefersReducedMotion={prefersReducedMotion}
      />
    </div>
  );
}
