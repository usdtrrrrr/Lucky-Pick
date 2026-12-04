// modes/plinko/PlinkoSlotsLayer.tsx — Neon divider slots layer with proportional widths and winner highlight
"use client";

import type { PlinkoSlot } from "./plinko.logic";
import { PLINKO_SLOT_TOP_Y, PLINKO_WORLD_W } from "./plinko-physics";

export const PLINKO_LABEL_MIN_WIDTH = 44;
const SLOT_H = 56;

interface PlinkoSlotsLayerProps {
  slots: PlinkoSlot[];
  winningItemId: string | null;
  isLanded: boolean;
  showNumbersOnly: boolean;
}

function fitLabel(label: string, widthPx: number): string {
  const maxChars = Math.max(3, Math.floor(widthPx / 8.5));
  if (label.length <= maxChars) return label;
  return `${label.slice(0, maxChars - 1)}…`;
}

export function PlinkoSlotsLayer({
  slots,
  winningItemId,
  isLanded,
  showNumbersOnly,
}: PlinkoSlotsLayerProps) {
  return (
    <g>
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
              rx={Math.min(5, width * 0.3)}
              fill={slot.accentHex}
              fillOpacity={isWinner ? 0.98 : isLanded ? 0.34 : 0.8}
              stroke={isWinner ? "#fde047" : "transparent"}
              strokeWidth={isWinner ? Math.min(2.6, Math.max(1.2, width * 0.2)) : 0}
            />
            {slot.slotIndex > 0 ? (
              <rect
                x={slot.startX * PLINKO_WORLD_W - 0.8}
                y={PLINKO_SLOT_TOP_Y - 3}
                width="1.6"
                height={SLOT_H + 3}
                rx="0.8"
                fill="#38bdf8"
                fillOpacity="0.85"
              />
            ) : null}

            {showFullLabel ? (
              <>
                <text x={centerX} y={PLINKO_SLOT_TOP_Y + 24} textAnchor="middle" className="pointer-events-none select-none fill-white text-[10px] font-bold">
                  {fitLabel(slot.item.label, width)}
                </text>
                <text x={centerX} y={PLINKO_SLOT_TOP_Y + 42} textAnchor="middle" className="pointer-events-none select-none fill-white/90 font-mono text-[9px]">
                  {pct}%
                </text>
              </>
            ) : width >= 15 ? (
              <text x={centerX} y={centerY + 3.5} textAnchor="middle" className="pointer-events-none select-none fill-white font-mono text-[9px] font-bold">
                {seatNum}
              </text>
            ) : width >= 8 ? (
              <text
                x={centerX}
                y={centerY}
                textAnchor="middle"
                dominantBaseline="central"
                transform={`rotate(-90 ${centerX} ${centerY})`}
                className="pointer-events-none select-none fill-white font-mono text-[7.5px] font-bold"
              >
                {seatNum}
              </text>
            ) : isWinner ? (
              <text x={centerX} y={PLINKO_SLOT_TOP_Y - 5} textAnchor="middle" className="pointer-events-none select-none fill-amber-300 font-mono text-[9px] font-bold">
                #{seatNum}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}
