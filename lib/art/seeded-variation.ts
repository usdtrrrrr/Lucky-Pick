// lib/art/seeded-variation.ts — Deterministic seeded palette, pattern, and accessory variation helper
import type {
  ArtDetailLevel,
  ArtPalette,
  DensityTier,
  SeededArtVariation,
} from "@/types";

export const ART_PALETTES: readonly ArtPalette[] = [
  { id: "emerald", name: "Emerald", primary: "#10b981", secondary: "#059669", accent: "#fbbf24", dark: "#064e3b", highlight: "#a7f3d0", ink: "#022c22" },
  { id: "cobalt", name: "Cobalt", primary: "#0ea5e9", secondary: "#0284c7", accent: "#fde047", dark: "#0c4a6e", highlight: "#bae6fd", ink: "#082f49" },
  { id: "amber", name: "Amber", primary: "#f59e0b", secondary: "#d97706", accent: "#fef08a", dark: "#78350f", highlight: "#fde68a", ink: "#451a03" },
  { id: "crimson", name: "Crimson", primary: "#e11d48", secondary: "#be123c", accent: "#fcd34d", dark: "#881337", highlight: "#fecdd3", ink: "#4c0519" },
  { id: "violet", name: "Violet", primary: "#8b5cf6", secondary: "#6d28d9", accent: "#f472b6", dark: "#4c1d95", highlight: "#ddd6fe", ink: "#2e1065" },
  { id: "teal", name: "Teal", primary: "#14b8a6", secondary: "#0f766e", accent: "#fb923c", dark: "#134e4a", highlight: "#99f6e4", ink: "#042f2e" },
  { id: "coral", name: "Coral", primary: "#f97316", secondary: "#ea580c", accent: "#fef08a", dark: "#7c2d12", highlight: "#fed7aa", ink: "#431407" },
  { id: "indigo", name: "Indigo", primary: "#6366f1", secondary: "#4338ca", accent: "#38bdf8", dark: "#312e81", highlight: "#c7d2fe", ink: "#1e1b4b" },
  { id: "magenta", name: "Magenta", primary: "#ec4899", secondary: "#be185d", accent: "#fde047", dark: "#831843", highlight: "#fbcfe8", ink: "#500724" },
  { id: "lime", name: "Lime", primary: "#84cc16", secondary: "#4d7c0f", accent: "#f97316", dark: "#365314", highlight: "#d9f99d", ink: "#1a2e05" },
  { id: "cyan", name: "Cyan", primary: "#06b6d4", secondary: "#0e7490", accent: "#f43f5e", dark: "#164e63", highlight: "#a5f3fc", ink: "#083344" },
  { id: "gold", name: "Gold", primary: "#eab308", secondary: "#ca8a04", accent: "#ef4444", dark: "#713f12", highlight: "#fef08a", ink: "#422006" },
];

export const ACCESSORY_NAMES = [
  "sunglasses",
  "bowTie",
  "partyHat",
  "scarf",
  "snorkel",
  "crown",
] as const;

export const PATTERN_NAMES = [
  "solid",
  "stripes",
  "dots",
  "chevron",
  "stars",
  "checker",
] as const;

export const ART_ACCESSORY_COUNT = ACCESSORY_NAMES.length;
export const ART_PATTERN_COUNT = PATTERN_NAMES.length;
export const ART_CREATURE_COUNT = 8;
export const ART_CREST_COUNT = 8;
export const ART_SUIT_COUNT = 4;

export function hashArtSeed(seedId: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedId.length; i++) {
    h ^= seedId.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function mixSeedBits(seed: number, salt: number): number {
  let x = (seed ^ Math.imul(salt + 1, 0x9e3779b9)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export function getArtDetailLevel(densityTier: DensityTier): ArtDetailLevel {
  return densityTier === "comfortable" ? "full" : "simple";
}

export function getSeededArtVariation(seedId: string): SeededArtVariation {
  const hash = hashArtSeed(seedId || "default");
  const paletteIndex = mixSeedBits(hash, 1) % ART_PALETTES.length;
  const accessoryIndex = mixSeedBits(hash, 2) % ART_ACCESSORY_COUNT;
  const patternIndex = mixSeedBits(hash, 3) % ART_PATTERN_COUNT;
  const creatureIndex = mixSeedBits(hash, 4) % ART_CREATURE_COUNT;
  const crestIndex = mixSeedBits(hash, 5) % ART_CREST_COUNT;
  const suitIndex = mixSeedBits(hash, 6) % ART_SUIT_COUNT;
  const skinIndex = mixSeedBits(hash, 7) % 6;
  const hairIndex = mixSeedBits(hash, 8) % 6;
  const expressionIndex = mixSeedBits(hash, 9) % 4;

  return {
    seedId,
    hash,
    paletteIndex,
    palette: ART_PALETTES[paletteIndex],
    accessoryIndex,
    patternIndex,
    creatureIndex,
    crestIndex,
    suitIndex,
    skinIndex,
    hairIndex,
    expressionIndex,
  };
}

export function getArtLookKey(variation: SeededArtVariation): string {
  return `${variation.paletteIndex}-${variation.accessoryIndex}-${variation.patternIndex}`;
}
