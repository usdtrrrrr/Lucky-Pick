// modes/PickHistoryPanel.tsx — Ticket-style rows in coin tray history panel with Arcade buttons
"use client";

import { Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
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
    <div className="flex flex-col p-4 space-y-3">
      {/* Coin Tray Header Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-amber-500/30 pb-3">
        <div className="flex items-baseline gap-2">
          <span className="font-pixel text-xs tracking-widest text-amber-400 uppercase">
            PRIZE LOG / COIN TRAY
          </span>
          <Chip variant="ink" size="sm">
            {records.length} picks
          </Chip>
        </div>

        {records.length > 0 ? (
          confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-400">
                Clear all records?
              </span>
              <Button
                variant="danger"
                size="sm"
                onClick={() => void handleClear()}
              >
                Confirm
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmClear(true)}
              icon={<Trash2 className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />}
            >
              Clear History
            </Button>
          )
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-2 py-3">
          <div className="h-10 w-full animate-pulse rounded-xl bg-zinc-800/60" />
          <div className="h-10 w-3/4 animate-pulse rounded-xl bg-zinc-800/60" />
        </div>
      ) : records.length === 0 ? (
        <div className="py-6 text-center text-xs text-zinc-400 font-mono">
          NO PICKS RECORDED YET. RUN A DRAW TO DISPENSE TICKETS.
        </div>
      ) : (
        <ul role="list" className="space-y-2">
          <AnimatePresence initial={false}>
            {records.slice(0, 20).map((record, index) => {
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
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex flex-col gap-1 rounded-xl border border-amber-500/40 bg-zinc-950/80 px-4 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Ticket side notches */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-1.5 top-1/2 h-3 w-1.5 -translate-y-1/2 rounded-r-full bg-[#0d0f22]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 top-1/2 h-3 w-1.5 -translate-y-1/2 rounded-l-full bg-[#0d0f22]"
                  />

                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="font-mono text-[10px] font-bold text-amber-500 shrink-0">
                      #{String(records.length - index).padStart(3, "0")}
                    </span>
                    <span className="truncate font-display text-sm font-bold text-zinc-100">
                      {resolvedLabels.join(", ")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-zinc-400 shrink-0">
                    <Chip variant="ticket" size="sm">
                      {modeName}
                    </Chip>
                    <span className="font-mono text-[11px] tabular-nums text-zinc-400">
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
