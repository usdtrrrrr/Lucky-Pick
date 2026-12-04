// modes/weighted-draw/weighted-draw.gallery.tsx — Dev gallery registration for Weighted Draw lottery ball art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { LotteryBallArt } from "./LotteryBallArt";

function WeightedDrawGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { paletteIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";

  return (
    <LotteryBallArt
      seedId={seedId}
      ballNumber={(paletteIndex % 9) + 1}
      label={isFull ? label : undefined}
      detail={detail}
      sizePx={isFull ? 46 : 34}
      isHighlighted={isFull}
    />
  );
}

registerGalleryArt({
  id: "weighted-draw",
  title: "Weighted Draw",
  subtitle: "Glossy lottery blower balls, nameplate reveal, and multi-draw rack",
  Component: WeightedDrawGallerySample,
});
