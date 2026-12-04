// modes/team-splitter/team-splitter.gallery.tsx — Dev gallery registration for Team Splitter mascot & jersey card art
"use client";

import { getSeededArtVariation, registerGalleryArt, type GalleryArtProps } from "@/lib/art";
import { TeamMascotCrest } from "./TeamMascotCrest";

function TeamSplitterGallerySample({ seedId, label, detail }: GalleryArtProps) {
  const { palette, patternIndex } = getSeededArtVariation(seedId);
  const isFull = detail === "full";
  const jerseyNum = (patternIndex % 9) + 1;

  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-2xs dark:border-zinc-700 dark:bg-zinc-900">
      <TeamMascotCrest
        seedId={seedId}
        accentHex={palette.primary}
        sizePx={isFull ? 34 : 26}
      />
      {isFull ? (
        <div className="flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
          <span
            style={{ backgroundColor: palette.primary }}
            className="rounded px-1 font-mono text-[8px] font-bold text-white"
          >
            #{jerseyNum}
          </span>
          <span className="max-w-[54px] truncate text-[9px] font-bold text-zinc-900 dark:text-zinc-100">
            {label}
          </span>
        </div>
      ) : (
        <span
          style={{ backgroundColor: palette.primary }}
          className="rounded px-1.5 py-0.5 font-mono text-[8px] font-bold text-white"
        >
          #{jerseyNum}
        </span>
      )}
    </div>
  );
}

registerGalleryArt({
  id: "team-splitter",
  title: "Team Splitter",
  subtitle: "Seeded shield mascot crests, draped banners, and jersey cards",
  Component: TeamSplitterGallerySample,
});
