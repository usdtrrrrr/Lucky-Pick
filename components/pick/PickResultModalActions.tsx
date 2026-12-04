"use client";

import { Check, Copy, RotateCcw, Trash2, UserMinus } from "lucide-react";
import type { RefObject } from "react";

interface PickResultModalActionsProps {
  pickAgainBtnRef: RefObject<HTMLButtonElement | null>;
  isTeamSplitter: boolean;
  isRangePool: boolean;
  confirmDelete: boolean;
  hasSelectedIds: boolean;
  copied: boolean;
  onPickAgain: () => void;
  onRemoveAndPickAgain: () => void;
  onRequestDelete: () => void;
  onCopy: () => void;
  onDismiss: () => void;
}

export function PickResultModalActions({
  pickAgainBtnRef,
  isTeamSplitter,
  isRangePool,
  confirmDelete,
  hasSelectedIds,
  copied,
  onPickAgain,
  onRemoveAndPickAgain,
  onRequestDelete,
  onCopy,
  onDismiss,
}: PickResultModalActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        ref={pickAgainBtnRef}
        type="button"
        onClick={onPickAgain}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Pick again</span>
      </button>

      {!isTeamSplitter ? (
        <button
          type="button"
          onClick={onRemoveAndPickAgain}
          disabled={!hasSelectedIds}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-50 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Remove and pick again</span>
        </button>
      ) : null}

      {!isTeamSplitter && !isRangePool && !confirmDelete ? (
        <button
          type="button"
          onClick={onRequestDelete}
          disabled={!hasSelectedIds}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-950 dark:text-rose-400 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Remove from list</span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={onCopy}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{copied ? "Copied" : "Copy result"}</span>
      </button>

      <button
        type="button"
        onClick={onDismiss}
        className="ml-auto inline-flex h-9 items-center rounded-lg px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
      >
        Close
      </button>
    </div>
  );
}
