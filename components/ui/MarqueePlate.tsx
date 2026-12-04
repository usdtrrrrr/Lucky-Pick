import type { HTMLAttributes, ReactNode } from "react";

export type MarqueePlateSize = "sm" | "md" | "lg";
export type MarqueePlateFont = "pixel" | "display";

export interface MarqueePlateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  bulbCount?: number;
  size?: MarqueePlateSize;
  font?: MarqueePlateFont;
}

const SIZE_CONTAINER: Record<MarqueePlateSize, string> = {
  sm: "px-2 py-1 gap-1.5 rounded-lg border-2",
  md: "px-3 py-1.5 gap-2.5 rounded-xl border-2",
  lg: "px-4 py-2 gap-3.5 rounded-2xl border-4",
};

const SIZE_TEXT: Record<MarqueePlateSize, string> = {
  sm: "text-xs tracking-wider",
  md: "text-sm sm:text-base tracking-widest",
  lg: "text-lg sm:text-xl tracking-widest",
};

const BULB_DOT_SIZE: Record<MarqueePlateSize, string> = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-2.5 w-2.5",
};

export function MarqueePlate({
  title,
  subtitle,
  badge,
  bulbCount = 6,
  size = "md",
  font = "pixel",
  className = "",
  ...props
}: MarqueePlateProps) {
  const bulbs = Array.from({ length: Math.max(2, Math.floor(bulbCount / 2)) }, (_, i) => i);
  const isPixel = font === "pixel";

  return (
    <div
      className={`relative inline-flex items-center justify-between overflow-hidden border-rose-800 bg-gradient-to-r from-rose-700 via-amber-500 to-rose-700 shadow-md dark:border-rose-950 ${
        SIZE_CONTAINER[size]
      } ${className}`}
      {...props}
    >
      {/* Left Chasing Bulbs */}
      <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
        {bulbs.map((i) => (
          <span
            key={`bulb-l-${i}`}
            style={{ animationDelay: `${i * 0.18}s` }}
            className={`lp-bulb rounded-full bg-amber-200 shadow-xs ${BULB_DOT_SIZE[size]}`}
          />
        ))}
      </div>

      {/* Marquee Center Plate */}
      <div className="relative flex items-center justify-center gap-2 rounded border border-amber-500/40 bg-zinc-950/95 px-2.5 py-0.5 shadow-inner">
        {/* Screw rivets on plate corners */}
        <span
          aria-hidden="true"
          className="absolute top-0.5 left-0.5 h-1 w-1 rounded-full bg-zinc-600 shadow-xs"
        />
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 h-1 w-1 rounded-full bg-zinc-600 shadow-xs"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-0.5 left-0.5 h-1 w-1 rounded-full bg-zinc-600 shadow-xs"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-0.5 right-0.5 h-1 w-1 rounded-full bg-zinc-600 shadow-xs"
        />

        <div className="flex flex-col items-center justify-center text-center">
          <span
            className={`font-bold text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] ${
              isPixel ? "font-mono uppercase" : "font-display"
            } ${SIZE_TEXT[size]}`}
          >
            {title}
          </span>
          {subtitle && (
            <span className="font-mono text-[9px] uppercase tracking-wider text-amber-400/80">
              {subtitle}
            </span>
          )}
        </div>
        {badge}
      </div>

      {/* Right Chasing Bulbs */}
      <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
        {bulbs.map((i) => (
          <span
            key={`bulb-r-${i}`}
            style={{ animationDelay: `${(bulbs.length + i) * 0.18}s` }}
            className={`lp-bulb rounded-full bg-amber-200 shadow-xs ${BULB_DOT_SIZE[size]}`}
          />
        ))}
      </div>
    </div>
  );
}
