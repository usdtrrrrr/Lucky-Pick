// modes/duck-race/duck-race.gallery.tsx — Dev gallery registration for Duck Race SVG illustration
"use client";

import { registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { DuckIllustration } from "./DuckIllustration";

function DuckGallerySample({ seedId, label, detail }: GalleryArtProps) {
  return (
    <DuckIllustration
      seedId={seedId}
      label={label}
      detail={detail}
      width={80}
      height={60}
    />
  );
}

registerGalleryArt({
  id: "duck-race",
  title: "Duck Race",
  subtitle: "Layered ducks with seeded colors, patterns, and 6 accessories",
  Component: DuckGallerySample,
});
