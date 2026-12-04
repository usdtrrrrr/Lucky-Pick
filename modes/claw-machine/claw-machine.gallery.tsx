// modes/claw-machine/claw-machine.gallery.tsx — Dev gallery registration for Claw Machine plush art
"use client";

import { registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { ClawPlushToy } from "./ClawPlushToy";

function ClawGallerySample({ seedId, label, detail }: GalleryArtProps) {
  return (
    <ClawPlushToy
      seedId={seedId}
      label={label}
      detail={detail}
      sizePx={detail === "full" ? 64 : 44}
    />
  );
}

registerGalleryArt({
  id: "claw-machine",
  title: "Claw Machine",
  subtitle: "8 seeded arcade plush creatures with ribbons and optional tags",
  Component: ClawGallerySample,
});
