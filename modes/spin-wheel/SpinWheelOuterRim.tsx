// modes/spin-wheel/SpinWheelOuterRim.tsx — Static outer gold rim and chasing LED bulbs for Spin Wheel
"use client";

const CENTER = 160;
const OUTER_RIM_RADIUS = 154;
const BULB_RADIUS = 148;
const LED_ANGLES = Array.from({ length: 16 }, (_, idx) => idx * 22.5);

interface SpinWheelOuterRimProps {
  isSpinning: boolean;
  hasWinner: boolean;
}

export function SpinWheelOuterRim({
  isSpinning,
  hasWinner,
}: SpinWheelOuterRimProps) {
  return (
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
            className={`lp-bulb ${hasWinner ? "fill-amber-200" : "fill-amber-100"}`}
          />
        );
      })}
    </svg>
  );
}
