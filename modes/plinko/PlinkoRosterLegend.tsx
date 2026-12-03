// modes/plinko/PlinkoRosterLegend.tsx — Compact seat-number roster legend highlighting the winning slot
"use client";

import type { PlinkoSlot } from "./plinko.logic";

interface PlinkoRosterLegendProps {
  slots: PlinkoSlot[];
  winningItemId: string | null;
  isLanded: boolean;
}

export function PlinkoRosterLegend({
  slots,
  winningItemId,
  isLanded,
}: PlinkoRosterLegendProps) {
  return (
    <div
      aria-label="Slot seat legend"
      className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-white/80 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      {slots.map((slot) => {
        const isWinner = isLanded && winningItemId === slot.item.id;
        return (
          <span
            key={slot.item.id}
            title={`#${slot.slotIndex + 1} · ${slot.item.label} (${(slot.poolProbability * 100).toFixed(1)}%)`}
            aria-label={`Slot ${slot.slotIndex + 1}${isWinner ? `, winner ${slot.item.label}` : ""}`}
            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums transition-colors duration-150 ${
              isWinner
                ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 ring-1 ring-emerald-500/40 dark:border-emerald-400 dark:bg-emerald-950/70 dark:text-emerald-100"
                : isLanded
                  ? "border-zinc-200/70 bg-zinc-50/70 text-zinc-400 dark:border-zinc-800/70 dark:bg-zinc-950/40 dark:text-zinc-500"
                  : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300"
            }`}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: slot.accentHex }}
            />
            <span>#{slot.slotIndex + 1}</span>
            {isWinner ? (
              <span className="max-w-[160px] truncate font-sans text-[11px] font-semibold">
                {slot.item.label}
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
