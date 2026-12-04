// components/art/ArtGalleryView.tsx — Dev art gallery matrix showing every registered mode at full and simple detail
"use client";

import { useState } from "react";
import type { GalleryArtEntry } from "@/lib/art";
import type { ArtDetailLevel } from "@/types";

interface ArtGalleryViewProps {
  entries: GalleryArtEntry[];
}

const SAMPLE_SEEDS = Array.from({ length: 12 }, (_, idx) => ({
  seedId: `gallery-seed-${idx + 1}`,
  label: `Entry ${idx + 1}`,
  index: idx,
}));

export function ArtGalleryView({ entries }: ArtGalleryViewProps) {
  const [detailFilter, setDetailFilter] = useState<"both" | ArtDetailLevel>("both");
  const detailsToShow: ArtDetailLevel[] =
    detailFilter === "both" ? ["full", "simple"] : [detailFilter];

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Illustration Gallery
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Development preview · {entries.length} modes · 12 seeded variations each
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
          {(["both", "full", "simple"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDetailFilter(mode)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                detailFilter === mode
                  ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
              }`}
            >
              {mode === "both" ? "Full + Simple" : `${mode} detail`}
            </button>
          ))}
        </div>
      </header>

      {entries.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          No mode illustrations registered yet.
        </p>
      ) : (
        <div className="space-y-8">
          {entries.map((entry) => {
            const ArtComponent = entry.Component;
            return (
              <section key={entry.id} className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-zinc-200/80 pb-2 dark:border-zinc-800">
                  <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {entry.title}
                  </h2>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {entry.subtitle}
                  </span>
                </div>

                <div className="space-y-4">
                  {detailsToShow.map((detail) => (
                    <div key={`${entry.id}-${detail}`} className="space-y-2">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {detail} detail (12 seeds)
                      </p>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                        {SAMPLE_SEEDS.map((seed) => (
                          <div
                            key={`${entry.id}-${detail}-${seed.seedId}`}
                            className="flex flex-col items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900"
                          >
                            <div className="flex h-24 w-full items-center justify-center overflow-hidden">
                              <ArtComponent
                                seedId={seed.seedId}
                                label={seed.label}
                                detail={detail}
                                index={seed.index}
                              />
                            </div>
                            <span className="w-full truncate text-center font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                              {seed.seedId}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
