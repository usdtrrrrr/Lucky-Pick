"use client";

import type { PlinkoPeg, PlinkoSlot } from "./plinko.logic";
import type {
  PlinkoBallSquash,
  PlinkoPegEffect,
  PlinkoTrailPoint,
} from "./usePlinko";

interface PlinkoBoardProps {
  slots: PlinkoSlot[];
  pegs: PlinkoPeg[];
  ballPos: { x: number; y: number } | null;
  trail: PlinkoTrailPoint[];
  pegEffects: Record<string, PlinkoPegEffect>;
  ballSquash: PlinkoBallSquash | null;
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
  trail,
  pegEffects,
  ballSquash,
  winningItemId,
  isLanded,
}: PlinkoBoardProps) {
  const ballX = ballPos ? ballPos.x * BOARD_W : 0;
  const ballY = ballPos ? ballPos.y * BOARD_H : 0;
  const ballTransform = ballSquash
    ? `translate(${ballX}, ${ballY}) rotate(${ballSquash.angleDeg.toFixed(1)}) scale(${ballSquash.scaleX.toFixed(3)}, ${ballSquash.scaleY.toFixed(3)})`
    : `translate(${ballX}, ${ballY})`;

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
          const effect = pegEffects[peg.key];
          const baseX = peg.x * BOARD_W;
          const baseY = peg.y * BOARD_H;
          const wobble = effect
            ? Math.sin(effect.progress * Math.PI * 3) *
              (1 - effect.progress) *
              3.2 *
              effect.strength
            : 0;
          const cx = baseX + (effect ? effect.dx * wobble : 0);
          const cy = baseY + (effect ? effect.dy * wobble : 0);
          const flashOpacity = effect ? Math.max(0, 1 - effect.progress) : 0;

          return (
            <g key={peg.key}>
              {effect ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={4.5 + effect.progress * 7}
                  fill="none"
                  stroke="#10b981"
                  strokeOpacity={flashOpacity * 0.65}
                  strokeWidth={1.5}
                />
              ) : null}
              <circle
                cx={cx}
                cy={cy}
                r={effect ? 4.5 + flashOpacity * 2 : 4.5}
                className={
                  effect
                    ? "fill-emerald-500 dark:fill-emerald-400"
                    : "fill-zinc-400 dark:fill-zinc-600"
                }
              />
            </g>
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

        {trail.map((point, index) => {
          const ratio = (index + 1) / (trail.length + 1);
          return (
            <circle
              key={`trail-${index}`}
              cx={point.x * BOARD_W}
              cy={point.y * BOARD_H}
              r={2.5 + ratio * 5}
              className="fill-emerald-500 dark:fill-emerald-400"
              fillOpacity={ratio * 0.28}
            />
          );
        })}

        {ballPos ? (
          <g transform={ballTransform}>
            <circle
              cx={0}
              cy={0}
              r={9}
              className="fill-emerald-600 stroke-white stroke-2 dark:fill-emerald-400 dark:stroke-zinc-950"
            />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
