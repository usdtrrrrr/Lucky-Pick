// modes/plinko/PlinkoBoard.tsx — SVG Plinko board with scaled pegs, ball, and seat-numbered narrow slots
"use client";

import type { PlinkoGeometry, PlinkoPeg, PlinkoSlot } from "./plinko.logic";
import { PLINKO_SLOT_TOP_Y, PLINKO_WORLD_H, PLINKO_WORLD_W } from "./plinko-physics";
import type {
  PlinkoBallSquash,
  PlinkoPegEffect,
  PlinkoTrailPoint,
} from "./usePlinko";

interface PlinkoBoardProps {
  slots: PlinkoSlot[];
  geometry: PlinkoGeometry;
  pegs: PlinkoPeg[];
  ballPos: { x: number; y: number } | null;
  trail: PlinkoTrailPoint[];
  pegEffects: Record<string, PlinkoPegEffect>;
  ballSquash: PlinkoBallSquash | null;
  winningItemId: string | null;
  isLanded: boolean;
  showNumbersOnly: boolean;
}

const SLOT_H = 56;
export const PLINKO_LABEL_MIN_WIDTH = 44;

function fitLabel(label: string, widthPx: number): string {
  const maxChars = Math.max(3, Math.floor(widthPx / 8.5));
  if (label.length <= maxChars) return label;
  return `${label.slice(0, maxChars - 1)}…`;
}

export function PlinkoBoard({
  slots,
  geometry,
  pegs,
  ballPos,
  trail,
  pegEffects,
  ballSquash,
  winningItemId,
  isLanded,
  showNumbersOnly,
}: PlinkoBoardProps) {
  const ballX = ballPos ? ballPos.x * PLINKO_WORLD_W : 0;
  const ballY = ballPos ? ballPos.y * PLINKO_WORLD_H : 0;
  const ballTransform = ballSquash
    ? `translate(${ballX}, ${ballY}) rotate(${ballSquash.angleDeg.toFixed(1)}) scale(${ballSquash.scaleX.toFixed(3)}, ${ballSquash.scaleY.toFixed(3)})`
    : `translate(${ballX}, ${ballY})`;

  const pegR = geometry.pegRadius;
  const ballR = geometry.ballRadius;
  const ballStroke = Math.max(0.9, Math.min(2, ballR * 0.24));

  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-200 bg-white p-2 sm:p-3 dark:border-zinc-800 dark:bg-zinc-900">
      <svg
        viewBox={`0 0 ${PLINKO_WORLD_W} ${PLINKO_WORLD_H}`}
        role="img"
        aria-label={`Weighted Plinko pegboard with ${slots.length} slots`}
        className="mx-auto h-auto max-h-[340px] w-full"
      >
        <circle
          cx={PLINKO_WORLD_W / 2}
          cy={18}
          r={Math.max(5.5, ballR + 1.5)}
          className="fill-zinc-200 dark:fill-zinc-800"
        />

        {pegs.map((peg) => {
          const effect = pegEffects[peg.key];
          const baseX = peg.x * PLINKO_WORLD_W;
          const baseY = peg.y * PLINKO_WORLD_H;
          const wobble = effect
            ? Math.sin(effect.progress * Math.PI * 3) *
              (1 - effect.progress) *
              (pegR * 0.72) *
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
                  r={pegR + effect.progress * (pegR * 1.55)}
                  fill="none"
                  stroke="#10b981"
                  strokeOpacity={flashOpacity * 0.65}
                  strokeWidth={Math.max(1, pegR * 0.35)}
                />
              ) : null}
              <circle
                cx={cx}
                cy={cy}
                r={effect ? pegR + flashOpacity * (pegR * 0.45) : pegR}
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
          const rawW = (slot.endX - slot.startX) * PLINKO_WORLD_W;
          const pad = Math.min(1.5, rawW * 0.08);
          const x = slot.startX * PLINKO_WORLD_W + pad;
          const width = Math.max(1.5, rawW - pad * 2);
          const centerX = x + width / 2;
          const isWinner = isLanded && winningItemId === slot.item.id;
          const pct = (slot.poolProbability * 100).toFixed(0);
          const showFullLabel = !showNumbersOnly && width >= PLINKO_LABEL_MIN_WIDTH;
          const seatNum = `${slot.slotIndex + 1}`;
          const centerY = PLINKO_SLOT_TOP_Y + SLOT_H / 2;

          return (
            <g key={slot.item.id}>
              <rect
                x={x}
                y={PLINKO_SLOT_TOP_Y}
                width={width}
                height={SLOT_H}
                rx={Math.min(6, width * 0.32)}
                fill={slot.accentHex}
                fillOpacity={isWinner ? 0.96 : isLanded ? 0.32 : 0.76}
                stroke={isWinner ? "#10b981" : "transparent"}
                strokeWidth={isWinner ? Math.min(2.5, Math.max(1.2, width * 0.2)) : 0}
              />
              {showFullLabel ? (
                <>
                  <text
                    x={centerX}
                    y={PLINKO_SLOT_TOP_Y + 24}
                    textAnchor="middle"
                    className="pointer-events-none select-none fill-white text-[10px] font-semibold"
                  >
                    {fitLabel(slot.item.label, width)}
                  </text>
                  <text
                    x={centerX}
                    y={PLINKO_SLOT_TOP_Y + 42}
                    textAnchor="middle"
                    className="pointer-events-none select-none fill-white/90 font-mono text-[9px]"
                  >
                    {pct}%
                  </text>
                </>
              ) : width >= 15 ? (
                <text
                  x={centerX}
                  y={centerY + 3.5}
                  textAnchor="middle"
                  className="pointer-events-none select-none fill-white font-mono text-[9px] font-semibold"
                >
                  {seatNum}
                </text>
              ) : width >= 8 ? (
                <text
                  x={centerX}
                  y={centerY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(-90 ${centerX} ${centerY})`}
                  className="pointer-events-none select-none fill-white font-mono text-[7.5px] font-semibold"
                >
                  {seatNum}
                </text>
              ) : isWinner ? (
                <text
                  x={centerX}
                  y={PLINKO_SLOT_TOP_Y - 5}
                  textAnchor="middle"
                  className="pointer-events-none select-none fill-emerald-600 font-mono text-[9px] font-bold dark:fill-emerald-400"
                >
                  #{seatNum}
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
              cx={point.x * PLINKO_WORLD_W}
              cy={point.y * PLINKO_WORLD_H}
              r={Math.max(1, ballR * (0.28 + ratio * 0.56))}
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
              r={ballR}
              strokeWidth={ballStroke}
              className="fill-emerald-600 stroke-white dark:fill-emerald-400 dark:stroke-zinc-950"
            />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
