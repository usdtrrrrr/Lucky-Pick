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
      className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-center gap-1 rounded-lg border border-rose-300/60 arcade-floor px-2.5 py-2 dark:border-amber-400/30"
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
                ? "border-amber-500 bg-amber-100/90 font-semibold text-amber-950 ring-1 ring-amber-500/40 dark:border-amber-400 dark:bg-amber-950/70 dark:text-amber-100"
                : isLanded
                  ? "border-rose-200/70 bg-rose-50/50 text-zinc-500 dark:border-amber-400/15 dark:bg-[#0c0d1c]/40 dark:text-zinc-400"
                  : "border-rose-200/80 bg-rose-50/80 text-zinc-700 dark:border-amber-400/20 dark:bg-[#0c0d1c]/60 dark:text-zinc-200"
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
