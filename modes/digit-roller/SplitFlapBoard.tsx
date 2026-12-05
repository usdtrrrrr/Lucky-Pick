"use client";

import type { DigitRollPlan } from "./digit-roller.logic";
import type { DigitRollerPhase } from "./useDigitRoller";
import { DigitReelColumn } from "./DigitReelColumn";

interface SplitFlapBoardProps {
  poolName: string;
  rangeMin?: number;
  rangeMax?: number;
  idleSlotCount: number;
  activePlan: DigitRollPlan | null;
  lockedCount: number;
  phase: DigitRollerPhase;
  remainingCount: number;
  totalCount: number;
  noRepeats: boolean;
  prefersReducedMotion: boolean;
  onFlapTick: () => void;
}

function CornerScrew({ angleDeg }: { angleDeg: number }) {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      className="shrink-0 drop-shadow-xs"
    >
      <circle cx="7" cy="7" r="6" fill="#27272a" stroke="#52525b" strokeWidth="1" />
      <circle cx="7" cy="7" r="4.3" fill="#a1a1aa" />
      <g transform={`rotate(${angleDeg} 7 7)`}>
        <line x1="3.4" y1="7" x2="10.6" y2="7" stroke="#18181b" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function PlateRivet() {
  return (
    <svg aria-hidden="true" width="6" height="6" viewBox="0 0 6 6" className="shrink-0">
      <circle cx="3" cy="3" r="2.4" fill="#d97706" stroke="#78350f" strokeWidth="0.7" />
    </svg>
  );
}

export function SplitFlapBoard({
  poolName,
  rangeMin,
  rangeMax,
  idleSlotCount,
  activePlan,
  lockedCount,
  phase,
  remainingCount,
  totalCount,
  noRepeats,
  prefersReducedMotion,
  onFlapTick,
}: SplitFlapBoardProps) {
  const slotCount = activePlan ? activePlan.slots.length : idleSlotCount;
  const statusLabel =
    phase === "rolling"
      ? "ROLLING"
      : phase === "suspense"
        ? "FINAL FLAP"
        : phase === "beat"
          ? "FINAL HOLD"
          : phase === "settled"
            ? "LOCKED"
            : "READY";

  return (
    /* Thin outer brass frame */
    <div
      data-board-frame="brass"
      className="w-full max-w-xl rounded-2xl border border-amber-500/80 bg-gradient-to-br from-amber-300 via-amber-600 to-yellow-800 p-[3px] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.45)]"
    >
      {/* Dark housing with screws */}
      <div
        data-board-housing="dark"
        className="relative flex flex-col gap-4 rounded-[13px] border border-zinc-950 bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 p-4 sm:p-5"
      >
        {/* Top corner screws & engraved label plate */}
        <div className="flex items-center justify-between gap-2">
          <CornerScrew angleDeg={24} />

          <div
            data-label-plate="true"
            className="flex min-w-0 items-center gap-2 rounded border border-amber-500/50 bg-zinc-950/90 px-3 py-1 shadow-inner"
          >
            <PlateRivet />
            <span className="truncate font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-amber-200">
              {poolName}
            </span>
            {rangeMin !== undefined && rangeMax !== undefined ? (
              <span className="hidden font-mono text-[10px] text-amber-400/80 sm:inline">
                [{rangeMin}–{rangeMax}]
              </span>
            ) : null}
            <PlateRivet />
          </div>

          <CornerScrew angleDeg={-38} />
        </div>

        {/* Recessed split-flap digit bay */}
        <div
          aria-live="polite"
          className="relative flex flex-col items-center gap-3 rounded-xl border border-zinc-950 bg-zinc-950/90 px-4 py-5 shadow-[inset_0_3px_12px_rgba(0,0,0,0.85)]"
        >
          <div className="flex w-full items-center justify-between px-1">
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-500">
              Departure Board
            </span>
            <span
              className={`font-mono text-[10px] font-semibold tracking-[0.14em] uppercase ${
                phase === "settled"
                  ? "text-amber-300"
                  : phase === "rolling" || phase === "suspense"
                    ? "text-emerald-400"
                    : "text-zinc-400"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {activePlan
              ? activePlan.slots.map((slot, index) => (
                  <DigitReelColumn
                    key={`${activePlan.result.executedAt}-${slot.slotIndex}`}
                    slot={slot}
                    slotCount={slotCount}
                    isLocked={index < lockedCount}
                    isLastSlot={index === activePlan.slots.length - 1}
                    isSuspenseTarget={
                      phase === "suspense" && index === activePlan.slots.length - 1
                    }
                    prefersReducedMotion={prefersReducedMotion}
                    onFlapTick={onFlapTick}
                  />
                ))
              : Array.from({ length: idleSlotCount }, (_, idx) => (
                  <DigitReelColumn
                    key={`idle-${idx}`}
                    slot={null}
                    slotCount={slotCount}
                    isLocked={false}
                    isSuspenseTarget={false}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                ))}
          </div>
        </div>

        {/* Bottom corner screws & "Remaining numbers" mechanical counter plate */}
        <div className="flex items-center justify-between gap-2">
          <CornerScrew angleDeg={62} />

          <div
            data-counter-plate="remaining-numbers"
            className="flex items-center gap-3 rounded border border-amber-500/45 bg-zinc-950 px-3 py-1.5 shadow-inner"
          >
            <PlateRivet />
            <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-amber-300/85">
              Remaining numbers
            </span>
            <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-amber-100 ring-1 ring-amber-500/30">
              {remainingCount.toLocaleString()} / {totalCount.toLocaleString()}
            </span>
            {noRepeats ? (
              <span className="hidden rounded border border-emerald-500/40 bg-emerald-950/60 px-1.5 py-0.5 font-mono text-[10px] uppercase text-emerald-300 sm:inline">
                No repeats
              </span>
            ) : null}
            <PlateRivet />
          </div>

          <CornerScrew angleDeg={-15} />
        </div>
      </div>
    </div>
  );
}
