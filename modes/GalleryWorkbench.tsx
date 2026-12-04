// modes/GalleryWorkbench.tsx — Client gallery wrapper rendering registered mode art in /gallery
"use client";

import { ArtGalleryView } from "@/components";
import { getRegisteredModeGallery } from "./gallery-registry";

export function GalleryWorkbench() {
  const entries = getRegisteredModeGallery();
  return <ArtGalleryView entries={entries} />;
}
