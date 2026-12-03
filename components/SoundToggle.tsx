"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCelebration } from "@/hooks";

export function SoundToggle() {
  const { isMuted, toggleMute } = useCelebration();

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-pressed={isMuted}
      aria-label={isMuted ? "Unmute sound effects" : "Mute sound effects"}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
    >
      {isMuted ? (
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{isMuted ? "Muted" : "Sound"}</span>
    </button>
  );
}
