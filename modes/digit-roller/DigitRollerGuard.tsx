"use client";

import { AlertCircle, SlidersHorizontal } from "lucide-react";
import Link from "next/link";

interface DigitRollerGuardProps {
  poolName: string;
}

export function DigitRollerGuard({ poolName }: DigitRollerGuardProps) {
  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-1 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {poolName}
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Digit Roller · Uniform Number Range Draw
        </p>
      </div>

      <div className="flex flex-col items-center justify-center gap-3 border-b border-zinc-200 bg-zinc-50/70 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-950/40">
        <AlertCircle
          className="h-6 w-6 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Digit Roller only supports number range pools
          </p>
          <p className="max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            &ldquo;{poolName}&rdquo; is a standard list. Select a pool with a
            Range badge, create a number range in the List Manager, or switch
            modes.
          </p>
        </div>
        <Link
          href="/lists"
          className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Open List Manager</span>
        </Link>
      </div>
    </div>
  );
}
