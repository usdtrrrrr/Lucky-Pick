// lib/art/index.ts — Public exports for the shared illustration art kit
export {
  ACCESSORY_NAMES,
  ART_ACCESSORY_COUNT,
  ART_CREST_COUNT,
  ART_CREATURE_COUNT,
  ART_PALETTES,
  ART_PATTERN_COUNT,
  ART_SUIT_COUNT,
  getArtDetailLevel,
  getArtLookKey,
  getSeededArtVariation,
  hashArtSeed,
  PATTERN_NAMES,
} from "./seeded-variation";
export {
  clearGalleryArtRegistry,
  listGalleryArt,
  registerGalleryArt,
} from "./gallery-registry";
export type { GalleryArtEntry, GalleryArtProps } from "./gallery-registry";
