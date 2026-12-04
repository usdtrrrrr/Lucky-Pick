// modes/hot-potato/hot-potato.gallery.tsx — Dev gallery registration for Hot Potato avatar & bomb art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { HotPotatoAvatar } from "./HotPotatoAvatar";

function HotPotatoGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { paletteIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";

  return (
    <HotPotatoAvatar
      seedId={seedId}
      seatNumber={(paletteIndex % 9) + 1}
      label={isFull ? label : undefined}
      detail={detail}
      sizePx={isFull ? 46 : 32}
      isHolding={isFull && paletteIndex % 3 === 0}
    />
  );
}

registerGalleryArt({
  id: "hot-potato",
  title: "Hot Potato",
  subtitle: "Seeded cartoon avatars, worried bomb with sparking fuse, and comic BOOM",
  Component: HotPotatoGallerySample,
});
