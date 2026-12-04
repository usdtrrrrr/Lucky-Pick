// modes/gift-box/gift-box.gallery.tsx — Dev gallery registration for Gift Box wrapping & unboxing art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { GiftBoxArt } from "./GiftBoxArt";

function GiftBoxGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";

  return (
    <div className="flex items-center justify-center py-1">
      <GiftBoxArt
        seedId={seedId}
        boxNumber={(patternIndex % 9) + 1}
        detail={detail}
        boxState={isFull ? "opened" : "sealed"}
        tier={patternIndex === 0 ? "Legendary" : "Epic"}
        prizeLabel={isFull ? label : undefined}
        sizePx={isFull ? 66 : 48}
        prefersReducedMotion
      />
    </div>
  );
}

registerGalleryArt({
  id: "gift-box",
  title: "Gift Box",
  subtitle: "Seeded wrapping paper patterns, satin ribbons, lid pop, and rarity rays",
  Component: GiftBoxGallerySample,
});
