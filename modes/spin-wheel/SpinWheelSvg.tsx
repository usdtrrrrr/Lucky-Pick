// modes/spin-wheel/SpinWheelSvg.tsx — Game-show wheel with gold LED rim, pegs, glossy slices, winner popout, and center hub
"use client";

import { motion, type MotionValue } from "motion/react";
import { describeSlicePath, type WheelSlice } from "./spin-wheel.logic";
import { SpinWheelFlapper } from "./SpinWheelFlapper";
import { SpinWheelStand } from "./SpinWheelStand";

interface SpinWheelSvgProps {
  slices: WheelSlice[];
  rotationMotion: MotionValue<number>;
  wheelSizePx: number;
  hideSliceLabels: boolean;
  winningItemId: string | null;
  tickSeq: number;
  isSpinning: boolean;
  prefersReducedMotion: boolean;
}

const CENTER = 160;
const OUTER_RIM_RADIUS = 154;
const BULB_RADIUS = 148;
const PEG_RADIUS = 140;
const SLICE_RADIUS = 136;
const LABEL_RADIUS = 88;
const LED_ANGLES = Array.from({ length: 16 }, (_, idx) => idx * 22.5);

function truncateLabel(label: string, sweepAngle: number): string {
  const maxChars = sweepAngle >= 60 ? 14 : sweepAngle >= 32 ? 10 : 7;
  if (label.length <= maxChars) return label;
  return `${label.slice(0, maxChars - 1)}…`;
}

export function SpinWheelSvg({
  slices,
  rotationMotion,
  wheelSizePx,
  hideSliceLabels,
  winningItemId,
  tickSeq,
  isSpinning,
  prefersReducedMotion,
}: SpinWheelSvgProps) {
  const strokeWidthClass =
    slices.length > 30
      ? "stroke-[0.65]"
      : slices.length > 16
        ? "stroke-[1]"
        : "stroke-[1.5]";

  const pegAngles =
    slices.length >= 6
      ? slices.map((s) => s.startAngle)
      : Array.from({ length: 12 }, (_, idx) => idx * 30);

  return (
    <div
      style={{ width: `${wheelSizePx}px`, height: `${wheelSizePx}px` }}
      className="relative flex shrink-0 items-center justify-center"
    >
      <SpinWheelStand />
      <SpinWheelFlapper
        tickSeq={tickSeq}
        isSpinning={isSpinning}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Static outer gold rim & chasing LED bulbs */}
      <svg
        viewBox="0 0 320 320"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      >
        <defs>
          <linearGradient id="wheel-gold-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="45%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>
        <circle
          cx={CENTER}
          cy={CENTER}
          r={OUTER_RIM_RADIUS}
          fill="none"
          stroke="url(#wheel-gold-rim)"
          strokeWidth="12"
        />
        {LED_ANGLES.map((angle, i) => {
          const rad = ((angle - 90) * Math.PI) / 180;
          const bx = CENTER + BULB_RADIUS * Math.cos(rad);
          const by = CENTER + BULB_RADIUS * Math.sin(rad);
          return (
            <circle
              key={`bulb-${angle}`}
              cx={bx}
              cy={by}
              r={isSpinning ? 2.6 : 2.3}
              style={{ animationDelay: `${i * 0.08}s` }}
              className={`lp-bulb ${
                winningItemId ? "fill-amber-200" : "fill-amber-100"
              }`}
            />
          );
        })}
      </svg>

      {/* Rotating wheel body */}
      <motion.div
        style={{ rotate: rotationMotion }}
        className="relative z-10 h-full w-full will-change-transform"
      >
        <svg
          viewBox="0 0 320 320"
          role="img"
          aria-label={`Weighted spin wheel with ${slices.length} slices`}
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="wheel-gloss-overlay" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
            </radialGradient>
            <radialGradient id="wheel-hub-metal" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </radialGradient>
          </defs>

          {slices.length === 1 ? (
            <circle
              cx={CENTER}
              cy={CENTER}
              r={SLICE_RADIUS}
              className={slices[0].fillClass}
            />
          ) : (
            slices.map((slice) => {
              const pathData = describeSlicePath(
                CENTER,
                CENTER,
                SLICE_RADIUS,
                slice.startAngle,
                slice.endAngle
              );
              const isWinner = winningItemId === slice.item.id;
              const midRad = ((slice.midAngle - 90) * Math.PI) / 180;
              const popOffset = isWinner ? 6.5 : 0;
              const popX = popOffset * Math.cos(midRad);
              const popY = popOffset * Math.sin(midRad);
              const labelX = CENTER + LABEL_RADIUS * Math.cos(midRad);
              const labelY = CENTER + LABEL_RADIUS * Math.sin(midRad);
              const textRotation =
                slice.midAngle > 180 ? slice.midAngle + 90 : slice.midAngle - 90;

              return (
                <g
                  key={slice.item.id}
                  transform={isWinner ? `translate(${popX.toFixed(2)} ${popY.toFixed(2)})` : undefined}
                >
                  <path
                    d={pathData}
                    className={`${slice.fillClass} ${
                      isWinner
                        ? "stroke-amber-300 stroke-[2.6]"
                        : `stroke-white ${strokeWidthClass} dark:stroke-zinc-950`
                    } transition-opacity duration-150 ${
                      winningItemId && !isWinner ? "opacity-65" : "opacity-100"
                    }`}
                  />
                  {!hideSliceLabels && slice.sweepAngle >= 16 ? (
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${textRotation.toFixed(2)} ${labelX.toFixed(2)} ${labelY.toFixed(2)})`}
                      className="pointer-events-none select-none fill-white text-[10.5px] font-bold"
                    >
                      {truncateLabel(slice.item.label, slice.sweepAngle)}
                    </text>
                  ) : null}
                </g>
              );
            })
          )}

          {/* Glossy wheel sheen overlay */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={SLICE_RADIUS}
            fill="url(#wheel-gloss-overlay)"
            className="pointer-events-none"
          />

          {/* Metallic rim pegs */}
          {pegAngles.map((angle, idx) => {
            const rad = ((angle - 90) * Math.PI) / 180;
            const px = CENTER + PEG_RADIUS * Math.cos(rad);
            const py = CENTER + PEG_RADIUS * Math.sin(rad);
            return (
              <circle
                key={`peg-${idx}-${angle.toFixed(1)}`}
                cx={px}
                cy={py}
                r="2.4"
                fill="#fef3c7"
                stroke="#451a03"
                strokeWidth="0.9"
              />
            );
          })}

          {/* Center metallic hub */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={23}
            fill="url(#wheel-hub-metal)"
            stroke="#451a03"
            strokeWidth="2"
          />
          <circle cx={CENTER} cy={CENTER} r={14} fill="#18181b" />
          <circle cx={CENTER} cy={CENTER} r={6} className="fill-emerald-400" />
        </svg>
      </motion.div>
    </div>
  );
}
