// lib/art/gallery-registry.ts — Extensible dev gallery registry for mode illustrations
import type { ComponentType } from "react";
import type { ArtDetailLevel } from "@/types";

export interface GalleryArtProps {
  seedId: string;
  label: string;
  detail: ArtDetailLevel;
  index: number;
}

export interface GalleryArtEntry {
  id: string;
  title: string;
  subtitle: string;
  Component: ComponentType<GalleryArtProps>;
}

const galleryEntries = new Map<string, GalleryArtEntry>();

export function registerGalleryArt(entry: GalleryArtEntry): void {
  galleryEntries.set(entry.id, entry);
}

export function listGalleryArt(): GalleryArtEntry[] {
  return Array.from(galleryEntries.values());
}

export function clearGalleryArtRegistry(): void {
  galleryEntries.clear();
}
