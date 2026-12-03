// modes/spin-wheel/SpinWheelSvg.tsx — Stage-sized SVG wheel supporting label-free compact/dense rendering
"use client";

import { motion, type MotionValue } from "motion/react";
import { describeSlicePath, type WheelSlice } from "./spin-wheel.logic";

interface SpinWheelSvgProps {
  slices: WheelSlice[];
  rotationMotion: MotionValue<number>;
  wheelSizePx: number;
  hideSliceLabels: boolean;
  winningItemId: string | null;
}

const CENTER = 160;
const RADIUS = 144;
const LABEL_RADIUS = 92;

function truncateLabel(label: string, sweepAngle: number): string {
  const maxChars = sweepAngle >= 60 ? 15 : sweepAngle >= 32 ? 11 : 8;
  if (label.length <= maxChars) {
    return label;
  }
  return `${label.slice(0, maxChars - 1)}…`;
}

export function SpinWheelSvg({
  slices,
  rotationMotion,
  wheelSizePx,
  hideSliceLabels,
  winningItemId,
}: SpinWheelSvgProps) {
  const strokeWidthClass =
    slices.length > 30
      ? "stroke-[0.65]"
      : slices.length > 16
        ? "stroke-[1]"
        : "stroke-[1.5]";

  return (
    <div
      style={{ width: `${wheelSizePx}px`, height: `${wheelSizePx}px` }}
      className="relative flex shrink-0 items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          className="drop-shadow-sm"
        >
          <path
            d="M14 25 L4 6 Q3 4 5 4 L23 4 Q25 4 24 6 Z"
            className="fill-zinc-950 stroke-white stroke-2 dark:fill-zinc-50 dark:stroke-zinc-950"
          />
        </svg>
      </div>

      <motion.div
        style={{ rotate: rotationMotion }}
        className="h-full w-full will-change-transform"
      >
        <svg
          viewBox="0 0 320 320"
          role="img"
          aria-label={`Weighted spin wheel with ${slices.length} slices`}
          className="h-full w-full"
        >
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS + 6}
            className="fill-zinc-200 dark:fill-zinc-800"
          />

          {slices.length === 1 ? (
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              className={slices[0].fillClass}
            />
          ) : (
            slices.map((slice) => {
              const pathData = describeSlicePath(
                CENTER,
                CENTER,
                RADIUS,
                slice.startAngle,
                slice.endAngle
              );
              const isWinner = winningItemId === slice.item.id;
              const labelRad = ((slice.midAngle - 90) * Math.PI) / 180;
              const labelX = CENTER + LABEL_RADIUS * Math.cos(labelRad);
              const labelY = CENTER + LABEL_RADIUS * Math.sin(labelRad);
              const textRotation =
                slice.midAngle > 180 ? slice.midAngle + 90 : slice.midAngle - 90;

              return (
                <g key={slice.item.id}>
                  <path
                    d={pathData}
                    className={`${slice.fillClass} stroke-white ${strokeWidthClass} transition-opacity duration-150 dark:stroke-zinc-950 ${
                      winningItemId && !isWinner ? "opacity-70" : "opacity-100"
                    }`}
                  />
                  {!hideSliceLabels && slice.sweepAngle >= 16 ? (
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${textRotation.toFixed(2)} ${labelX.toFixed(2)} ${labelY.toFixed(2)})`}
                      className="pointer-events-none select-none fill-white text-[11px] font-semibold"
                    >
                      {truncateLabel(slice.item.label, slice.sweepAngle)}
                    </text>
                  ) : null}
                </g>
              );
            })
          )}

          <circle
            cx={CENTER}
            cy={CENTER}
            r={24}
            className="fill-white stroke-zinc-200 stroke-2 dark:fill-zinc-900 dark:stroke-zinc-700"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r={6}
            className="fill-emerald-600 dark:fill-emerald-400"
          />
        </svg>
      </motion.div>
    </div>
  );
}
