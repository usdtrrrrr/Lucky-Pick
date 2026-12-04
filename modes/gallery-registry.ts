// modes/gallery-registry.ts — Collects registered mode gallery illustrations for the dev /gallery route
"use client";

import "./duck-race/duck-race.gallery";
import "./claw-machine/claw-machine.gallery";
import "./slot-machine/slot-machine.gallery";
import "./spin-wheel/spin-wheel.gallery";
import "./flip-card/flip-card.gallery";
import "./gift-box/gift-box.gallery";
import "./weighted-draw/weighted-draw.gallery";
import "./plinko/plinko.gallery";
import "./hot-potato/hot-potato.gallery";
import "./coin-dice/coin-dice.gallery";
import "./team-splitter/team-splitter.gallery";
import "./digit-roller/digit-roller.gallery";
import { listGalleryArt, type GalleryArtEntry } from "@/lib/art";

export function getRegisteredModeGallery(): GalleryArtEntry[] {
  return listGalleryArt();
}
