// modes/flip-card/FlipCardPopoutCard.tsx — Enlarged in-place winning card popout clamped inside stage bounds
"use client";

import { motion } from "motion/react";
import { FittedTileName } from "@/components";
import { getSeededArtVariation } from "@/lib/art";
import type { PopoutRect, StageRect } from "@/lib/pick/popout-rect";
import type { PoolItem } from "@/types";
import { PokerCardSuitCrest } from "./PokerCardSuitCrest";

interface FlipCardPopoutCardProps {
  winningItem: PoolItem;
  cellRect: StageRect;
  popoutRect: PopoutRect;
  prefersReducedMotion: boolean;
}

export function FlipCardPopoutCard({
  winningItem,
  cellRect,
  popoutRect,
  prefersReducedMotion,
}: FlipCardPopoutCardProps) {
  const variation = getSeededArtVariation(winningItem.id);
  const startScale = Math.min(1, cellRect.width / popoutRect.width);
  const crestSize = Math.max(16, Math.min(26, Math.round(popoutRect.width * 0.16)));

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? false
          : {
              x: -popoutRect.offsetX,
              y: -popoutRect.offsetY,
              scale: startScale,
              opacity: 0.92,
            }
      }
      animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      exit={{ opacity: 0, scale: startScale }}
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : { type: "spring", stiffness: 360, damping: 24, mass: 0.8 }
      }
      style={{
        left: `${popoutRect.x}px`,
        top: `${popoutRect.y}px`,
        width: `${popoutRect.width}px`,
        height: `${popoutRect.height}px`,
      }}
      aria-live="polite"
      className="pointer-events-none absolute z-30 flex flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-amber-100/90 text-center shadow-[0_0_30px_rgba(245,158,11,0.75),0_10px_28px_rgba(0,0,0,0.4)] ring-2 ring-amber-300/80 dark:from-zinc-900 dark:via-zinc-950 dark:to-amber-950/55"
    >
      {!prefersReducedMotion ? (
        <span aria-hidden="true" className="lp-shimmer-sweep" />
      ) : null}
      <div className="relative z-10 flex w-full flex-col items-center justify-center gap-1.5 px-1">
        <PokerCardSuitCrest
          suitIndex={variation.suitIndex}
          crestIndex={variation.crestIndex}
          palette={variation.palette}
          sizePx={crestSize}
        />
        <FittedTileName
          label={winningItem.label}
          tileWidth={popoutRect.width}
          tileHeight={popoutRect.height}
          fitOptions={{
            maxFontPx: 19,
            reserveTopPx: crestSize + 10,
            paddingYRatio: 0.1,
          }}
          className="text-zinc-950 dark:text-zinc-50"
        />
      </div>
    </motion.div>
  );
}
