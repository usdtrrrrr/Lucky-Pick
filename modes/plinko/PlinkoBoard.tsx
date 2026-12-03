"use client";

import type { PlinkoPeg, PlinkoSlot } from "./plinko.logic";

interface PlinkoBoardProps {
  slots: PlinkoSlot[];
  pegs: PlinkoPeg[];
  ballPos: { x: number; y: number } | null;
  activePegKey: string | null;
  winningItemId: string | null;
  isLanded: boolean;
}

const BOARD_W = 640;
const BOARD_H = 400;
const SLOT_TOP_Y = 332;
const SLOT_H = 56;

function fitLabel(label: string, widthPx: number): string {
  const maxChars = Math.max(3, Math.floor(widthPx / 8.5));
  if (label.length <= maxChars) return label;
  return `${label.slice(0, maxChars - 1)}…`;
}

export function PlinkoBoard({
  slots,
  pegs,
  ballPos,
  activePegKey,
  winningItemId,
  isLanded,
}: PlinkoBoardProps) {
  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
      <svg
        viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
        role="img"
        aria-label="Weighted Plinko pegboard"
        className="h-auto w-full"
      >
        <circle
          cx={BOARD_W / 2}
          cy={18}
          r={10}
          className="fill-zinc-200 dark:fill-zinc-800"
        />

        {pegs.map((peg) => {
          const isLit = peg.key === activePegKey;
          return (
            <circle
              key={peg.key}
              cx={peg.x * BOARD_W}
              cy={peg.y * BOARD_H}
              r={isLit ? 6.5 : 4.5}
              className={
                isLit
                  ? "fill-emerald-500 transition-all duration-100 dark:fill-emerald-400"
                  : "fill-zinc-400 dark:fill-zinc-600"
              }
            />
          );
        })}

        {slots.map((slot) => {
          const x = slot.startX * BOARD_W + 2;
          const width = Math.max(8, (slot.endX - slot.startX) * BOARD_W - 4);
          const isWinner = isLanded && winningItemId === slot.item.id;
          const pct = (slot.poolProbability * 100).toFixed(0);

          return (
            <g key={slot.item.id}>
              <rect
                x={x}
                y={SLOT_TOP_Y}
                width={width}
                height={SLOT_H}
                rx={7}
                fill={slot.accentHex}
                fillOpacity={isWinner ? 0.92 : isLanded ? 0.35 : 0.72}
                stroke={isWinner ? "#10b981" : "transparent"}
                strokeWidth={isWinner ? 2.5 : 0}
              />
              {width >= 28 ? (
                <text
                  x={x + width / 2}
                  y={SLOT_TOP_Y + 24}
                  textAnchor="middle"
                  className="pointer-events-none select-none fill-white text-[10px] font-semibold"
                >
                  {fitLabel(slot.item.label, width)}
                </text>
              ) : null}
              {width >= 24 ? (
                <text
                  x={x + width / 2}
                  y={SLOT_TOP_Y + 42}
                  textAnchor="middle"
                  className="pointer-events-none select-none fill-white/90 font-mono text-[9px]"
                >
                  {pct}%
                </text>
              ) : null}
            </g>
          );
        })}

        {ballPos ? (
          <g>
            <circle
              cx={ballPos.x * BOARD_W}
              cy={ballPos.y * BOARD_H}
              r={9.5}
              className="fill-emerald-600 stroke-white stroke-2 dark:fill-emerald-400 dark:stroke-zinc-950"
            />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
