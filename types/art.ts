// types/art.ts — Pure TypeScript art detail and seeded variation contracts

export type ArtDetailLevel = "full" | "simple";

export interface ArtPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  dark: string;
  highlight: string;
  ink: string;
}

export interface SeededArtVariation {
  seedId: string;
  hash: number;
  paletteIndex: number;
  palette: ArtPalette;
  accessoryIndex: number;
  patternIndex: number;
  creatureIndex: number;
  crestIndex: number;
  suitIndex: number;
  skinIndex: number;
  hairIndex: number;
  expressionIndex: number;
}
