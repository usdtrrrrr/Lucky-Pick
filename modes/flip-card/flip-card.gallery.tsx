// modes/flip-card/flip-card.gallery.tsx — Dev gallery registration for Flip Card poker deck art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { PokerCardBackSvg } from "./PokerCardBackSvg";
import { PokerCardSuitCrest } from "./PokerCardSuitCrest";

function FlipCardGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { palette, suitIndex, crestIndex, patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";

  if (!isFull) {
    return (
      <div className="h-14 w-11 overflow-hidden rounded-lg">
        <PokerCardBackSvg
          seedId={seedId}
          slotNumber={(patternIndex % 9) + 1}
          palette={palette}
          patternIndex={patternIndex}
          detail="simple"
        />
      </div>
    );
  }

  return (
    <div className="relative flex items-center gap-1.5">
      <div className="h-16 w-12 overflow-hidden rounded-lg border border-zinc-300 shadow-xs">
        <PokerCardBackSvg
          seedId={seedId}
          slotNumber={(patternIndex % 9) + 1}
          palette={palette}
          patternIndex={patternIndex}
          detail="full"
        />
      </div>
      <div className="relative flex h-16 w-12 flex-col items-center justify-between overflow-hidden rounded-lg border-2 border-amber-400 bg-white p-1 text-center shadow-xs">
        <PokerCardSuitCrest
          suitIndex={suitIndex}
          crestIndex={crestIndex}
          palette={palette}
          sizePx={14}
        />
        <span className="max-w-full truncate text-[8px] font-bold text-zinc-900">
          {label}
        </span>
        <span className="font-mono text-[7px] font-bold text-amber-700">WIN</span>
      </div>
    </div>
  );
}

registerGalleryArt({
  id: "flip-card",
  title: "Flip Card",
  subtitle: "Ornate poker card backs, gold foil borders, holographic shimmer, and seeded suits",
  Component: FlipCardGallerySample,
});
