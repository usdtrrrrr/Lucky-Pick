// modes/plinko/PlinkoBoard.tsx — Game-show wooden pegboard with chasing marquee bulbs, disc chip, and spotlight
"use client";

import type { PlinkoGeometry, PlinkoPeg, PlinkoSlot } from "./plinko.logic";
import { PLINKO_SLOT_TOP_Y, PLINKO_WORLD_H, PLINKO_WORLD_W } from "./plinko-physics";
import { PlinkoDiscChip } from "./PlinkoDiscChip";
import { PLINKO_LABEL_MIN_WIDTH, PlinkoSlotsLayer } from "./PlinkoSlotsLayer";
import type {
  PlinkoBallSquash,
  PlinkoPegEffect,
  PlinkoTrailPoint,
} from "./usePlinko";

export { PLINKO_LABEL_MIN_WIDTH };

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
const MARQUEE_BULBS = [0, 1, 2, 3, 4, 5, 6, 7];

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
  const wonSlot =
    isLanded && winningItemId
      ? slots.find((s) => s.item.id === winningItemId) ?? null
      : null;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-4 border-amber-900 bg-gradient-to-b from-amber-950 via-amber-900 to-zinc-950 shadow-lg">
      {/* Illuminated Game-Show Marquee */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-amber-700 bg-gradient-to-r from-rose-900 via-amber-700 to-rose-900 px-3 py-1">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {MARQUEE_BULBS.slice(0, 4).map((b) => (
            <span
              key={`pl-l-${b}`}
              style={{ animationDelay: `${b * 0.14}s` }}
              className="lp-bulb h-2 w-2 rounded-full bg-amber-200"
            />
          ))}
        </div>
        <span className="rounded bg-zinc-950/90 px-3 py-0.5 font-mono text-[10px] font-black tracking-widest text-amber-300">
          LUCKY PLINKO
        </span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {MARQUEE_BULBS.slice(4).map((b) => (
            <span
              key={`pl-r-${b}`}
              style={{ animationDelay: `${b * 0.14}s` }}
              className="lp-bulb h-2 w-2 rounded-full bg-amber-200"
            />
          ))}
        </div>
      </div>

      {/* Wooden Pegboard SVG Stage */}
      <div className="p-1.5 sm:p-2">
        <svg
          viewBox={`0 0 ${PLINKO_WORLD_W} ${PLINKO_WORLD_H}`}
          role="img"
          aria-label={`Weighted Plinko pegboard with ${slots.length} slots`}
          className="mx-auto h-auto max-h-[320px] w-full rounded-lg"
        >
          <defs>
            <linearGradient id="plinko-wood-bg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="55%" stopColor="#291206" />
              <stop offset="100%" stopColor="#1c0d04" />
            </linearGradient>
            <linearGradient id="plinko-spotlight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.04" />
              <stop offset="70%" stopColor="#fef08a" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0.38" />
            </linearGradient>
            <radialGradient id="plinko-brass-peg" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width={PLINKO_WORLD_W} height={PLINKO_WORLD_H} fill="url(#plinko-wood-bg)" />
          {[100, 200, 300, 400, 500].map((gx) => (
            <line
              key={`grain-${gx}`}
              x1={gx}
              y1={0}
              x2={gx}
              y2={PLINKO_WORLD_H}
              stroke="#92400e"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
          ))}

          {/* Festive top corner ribbons */}
          <polygon points="0,0 56,0 0,34" fill="#e11d48" fillOpacity="0.82" />
          <polygon
            points={`${PLINKO_WORLD_W},0 ${PLINKO_WORLD_W - 56},0 ${PLINKO_WORLD_W},34`}
            fill="#e11d48"
            fillOpacity="0.82"
          />

          <line
            x1={32}
            y1={18}
            x2={PLINKO_WORLD_W - 32}
            y2={18}
            stroke="#fbbf24"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {wonSlot ? (
            <polygon
              points={`${PLINKO_WORLD_W / 2 - 14},18 ${PLINKO_WORLD_W / 2 + 14},18 ${wonSlot.endX * PLINKO_WORLD_W},${PLINKO_SLOT_TOP_Y + SLOT_H} ${wonSlot.startX * PLINKO_WORLD_W},${PLINKO_SLOT_TOP_Y + SLOT_H}`}
              fill="url(#plinko-spotlight)"
              className="pointer-events-none"
            />
          ) : null}

          {pegs.map((peg) => {
            const effect = pegEffects[peg.key];
            const baseX = peg.x * PLINKO_WORLD_W;
            const baseY = peg.y * PLINKO_WORLD_H;
            const wobble = effect
              ? Math.sin(effect.progress * Math.PI * 3) * (1 - effect.progress) * (pegR * 0.72) * effect.strength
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
                    r={pegR + effect.progress * (pegR * 1.65)}
                    fill="none"
                    stroke="#34d399"
                    strokeOpacity={flashOpacity * 0.75}
                    strokeWidth={Math.max(1, pegR * 0.35)}
                  />
                ) : null}
                <circle
                  cx={cx}
                  cy={cy}
                  r={pegR}
                  fill={effect ? "#34d399" : "url(#plinko-brass-peg)"}
                  stroke="#451a03"
                  strokeWidth="0.6"
                />
                {!effect ? (
                  <circle
                    cx={cx - pegR * 0.28}
                    cy={cy - pegR * 0.28}
                    r={Math.max(0.55, pegR * 0.28)}
                    fill="#fffbeb"
                    fillOpacity="0.88"
                    className="pointer-events-none"
                  />
                ) : null}
              </g>
            );
          })}

          <PlinkoSlotsLayer
            slots={slots}
            winningItemId={winningItemId}
            isLanded={isLanded}
            showNumbersOnly={showNumbersOnly}
          />

          {trail.map((point, index) => {
            const ratio = (index + 1) / (trail.length + 1);
            return (
              <circle
                key={`trail-${index}`}
                cx={point.x * PLINKO_WORLD_W}
                cy={point.y * PLINKO_WORLD_H}
                r={Math.max(1, ballR * (0.28 + ratio * 0.54))}
                fill="#fde047"
                fillOpacity={ratio * 0.32}
              />
            );
          })}

          {ballPos ? (
            <g transform={ballTransform}>
              <PlinkoDiscChip radius={ballR} />
            </g>
          ) : null}
        </svg>
      </div>
    </div>
  );
}
