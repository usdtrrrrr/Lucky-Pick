"use client";

import { Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { PickRecord, Pool } from "@/types";
import { getMode } from "./registry";

interface PickHistoryPanelProps {
  pool: Pool;
  records: PickRecord[];
  isLoading: boolean;
  onClearHistory: () => Promise<number>;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PickHistoryPanel({
  pool,
  records,
  isLoading,
  onClearHistory,
}: PickHistoryPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const labelByItemId = useMemo(() => {
    const lookup = new Map<string, string>();
    for (const item of pool.items) {
      lookup.set(item.id, item.label);
    }
    return lookup;
  }, [pool.items]);

  async function handleClear() {
    await onClearHistory();
    setConfirmClear(false);
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <div className="flex items-baseline gap-2">
          <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Recent picks
          </h3>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {records.length}
          </span>
        </div>

        {records.length > 0 ? (
          confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-600 dark:text-rose-400">
                Clear pool history?
              </span>
              <button
                type="button"
                onClick={() => void handleClear()}
                className="h-7 rounded bg-rose-600 px-2.5 text-xs font-medium text-white hover:bg-rose-700 whitespace-nowrap"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-7 rounded border border-zinc-200 px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs font-medium text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 whitespace-nowrap dark:text-zinc-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear history</span>
            </button>
          )
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-2 border-t border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="h-8 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/50" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/50" />
        </div>
      ) : records.length === 0 ? (
        <div className="border-t border-zinc-200 px-5 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No picks recorded for this list yet. Run a draw above to record your
          first result.
        </div>
      ) : (
        <ul
          role="list"
          className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800"
        >
          <AnimatePresence initial={false}>
            {records.slice(0, 15).map((record) => {
              const resolvedLabels =
                record.selectedItemLabels && record.selectedItemLabels.length > 0
                  ? record.selectedItemLabels
                  : record.selectedItemIds.map(
                      (id) => labelByItemId.get(id) ?? id
                    );
              const modeName = getMode(record.modeId)?.name ?? record.modeId;

              return (
                <motion.li
                  key={record.id}
                  layout="position"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-baseline sm:justify-between"
                >
                  <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {resolvedLabels.join(", ")}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 shrink-0 dark:text-zinc-400">
                    <span>{modeName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatTimestamp(record.createdAt)}
                    </span>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
