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
    <div className="border-b border-zinc-200 bg-zinc-50/70 px-5 py-6 dark:border-zinc-800 dark:bg-zinc-950/40">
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
