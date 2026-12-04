// modes/weighted-draw/WeightedDrawResultStage.tsx — Lottery blower stage wrapper for Weighted Draw
"use client";

import type { ArtDetailLevel, ModePickResult, PoolItem } from "@/types";
import { LotteryBlowerStage } from "./LotteryBlowerStage";

interface WeightedDrawResultStageProps {
  items: PoolItem[];
  isRolling: boolean;
  previewLabel: string | null;
  lastResult: ModePickResult | null;
  detail: ArtDetailLevel;
  prefersReducedMotion: boolean;
}

export function WeightedDrawResultStage({
  items,
  isRolling,
  previewLabel,
  lastResult,
  detail,
  prefersReducedMotion,
}: WeightedDrawResultStageProps) {
  return (
    <div className="bg-transparent px-5 py-6">
      <LotteryBlowerStage
        items={items}
        isRolling={isRolling}
        previewLabel={previewLabel}
        lastResult={lastResult}
        detail={detail}
        prefersReducedMotion={prefersReducedMotion}
      />
    </div>
  );
}
