"use client";

import { ArrowRight, FastForward, Minimize2 } from "lucide-react";
import Link from "next/link";
import { DramaSelector, SoundToggle } from "@/components";
import { Button } from "@/components/ui";

export function PresentModeToolbar({
  onActionSlotChange,
  onExit,
  isRunActive = false,
  onSkipRun,
}: {
  onActionSlotChange: (el: HTMLDivElement | null) => void;
  onExit: () => void;
  isRunActive?: boolean;
  onSkipRun?: () => void;
}) {
  return (
    <div className="mb-3 flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <div
          ref={onActionSlotChange}
          className="arcade-action-slot flex flex-wrap items-center gap-2 shrink-0"
        />
        {isRunActive && onSkipRun ? (
          <Button
            variant="gold"
            size="sm"
            onClick={onSkipRun}
            title="Skip animation and show result (Space / Enter / Tap)"
            icon={<FastForward className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          >
            <span>Skip</span>
          </Button>
        ) : null}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <DramaSelector />
        <SoundToggle />
        <button
          type="button"
          onClick={onExit}
          aria-label="Exit present mode"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800 shadow-[0_2px_0_#cbd5e1] transition-all hover:bg-rose-50 hover:text-rose-900 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-[#0c0d1c] dark:text-zinc-200 dark:shadow-[0_2px_0_#09090b] dark:hover:bg-zinc-800 dark:hover:text-amber-300"
        >
          <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Exit</span>
        </button>
      </div>
    </div>
  );
}

export function PickWorkspaceSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden arcade-stage-frame bg-transparent">
      <div className="flex h-12 flex-wrap items-center gap-3 border-b-2 border-rose-800 bg-[#fffdfa]/90 px-3 dark:border-rose-950 dark:bg-[#0c0e22]/90">
        <div className="h-8 w-44 animate-pulse rounded-lg bg-rose-200/60 dark:bg-rose-950/60" />
        <div className="h-8 w-36 animate-pulse rounded-lg bg-rose-100/70 dark:bg-zinc-800/60" />
      </div>
      <div className="space-y-4 p-5">
        <div className="h-44 w-full animate-pulse rounded-xl bg-rose-100/50 dark:bg-zinc-800/40" />
      </div>
    </div>
  );
}

export function NoPoolsStageState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-amber-50">
        No lists available yet
      </h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-600 dark:text-zinc-300">
        Create a list and add items in the List Manager before running a pick.
      </p>
      <Link
        href="/lists"
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border-2 border-rose-900 bg-gradient-to-b from-rose-500 to-rose-700 px-4 font-display text-xs font-bold text-white shadow-[0_3px_0_#881337] transition-all hover:brightness-110 active:translate-y-0.5 active:shadow-[0_1px_0_#881337] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap"
      >
        <span>Go to List Manager</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

export function InsufficientItemsStageState({
  poolName,
  modeName,
  minItemsRequired,
}: {
  poolName: string;
  modeName: string;
  minItemsRequired: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-amber-50">
        &ldquo;{poolName}&rdquo; needs more items
      </h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-600 dark:text-zinc-300">
        {modeName} requires at least{" "}
        <span className="font-mono tabular-nums">{minItemsRequired}</span>{" "}
        {minItemsRequired === 1 ? "item" : "items"}. Add items in the List
        Manager or switch modes.
      </p>
      <Link
        href="/lists"
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border-2 border-rose-900 bg-gradient-to-b from-rose-500 to-rose-700 px-4 font-display text-xs font-bold text-white shadow-[0_3px_0_#881337] transition-all hover:brightness-110 active:translate-y-0.5 active:shadow-[0_1px_0_#881337] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap"
      >
        <span>Edit list</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

export function StageSkipButton({ onSkip }: { onSkip: () => void }) {
  return (
    <button
      type="button"
      onClick={onSkip}
      className="fixed right-5 bottom-14 z-30 inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-500 bg-zinc-950/90 px-3 py-1.5 font-display text-xs font-bold text-amber-300 shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
    >
      <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Skip (Space / Tap)</span>
    </button>
  );
}
