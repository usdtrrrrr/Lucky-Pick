"use client";

import { ArrowRight, Minimize2 } from "lucide-react";
import Link from "next/link";
import { SoundToggle } from "@/components";

export function PickWorkspaceHeader({
  poolsCount,
  modesCount,
}: {
  poolsCount: number;
  modesCount: number;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
          Pick Studio
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Choose a saved list and pick mode. Every completed pick is stored in
          pick history.
        </p>
      </div>
      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="font-mono tabular-nums">
          {poolsCount} {poolsCount === 1 ? "list" : "lists"}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          {modesCount} {modesCount === 1 ? "mode" : "modes"}
        </span>
      </div>
    </div>
  );
}

export function PresentModeToolbar({ onExit }: { onExit: () => void }) {
  return (
    <div className="mx-auto mb-4 flex w-full max-w-6xl items-center justify-end gap-2">
      <SoundToggle />
      <button
        type="button"
        onClick={onExit}
        aria-label="Exit present mode"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
      >
        <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Exit</span>
      </button>
    </div>
  );
}

export function PickWorkspaceSkeleton() {
  return (
    <div className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
        <div className="h-9 w-52 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800" />
        <div className="h-9 flex-1 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="space-y-4 p-5">
        <div className="h-7 w-52 animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-800" />
        <div className="h-44 w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800/50" />
      </div>
    </div>
  );
}

export function NoPoolsStageState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
        No lists available yet
      </h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        Create a list and add items in the List Manager before running a pick.
      </p>
      <Link
        href="/lists"
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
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
      <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
        &ldquo;{poolName}&rdquo; needs more items
      </h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        {modeName} requires at least{" "}
        <span className="font-mono tabular-nums">{minItemsRequired}</span>{" "}
        {minItemsRequired === 1 ? "item" : "items"}. Add items in the List
        Manager or switch modes.
      </p>
      <Link
        href="/lists"
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
      >
        <span>Edit list</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
