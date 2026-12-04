import type { HTMLAttributes, ReactNode } from "react";

export type ChipVariant = "default" | "ticket" | "gold" | "crimson" | "ink";
export type ChipSize = "sm" | "md";

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  size?: ChipSize;
  icon?: ReactNode;
  children: ReactNode;
}

const VARIANT_STYLES: Record<ChipVariant, string> = {
  default:
    "border border-zinc-300 bg-white/90 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200",
  ticket:
    "border border-amber-600/60 bg-amber-50 text-amber-950 shadow-xs dark:border-amber-400/50 dark:bg-amber-950/40 dark:text-amber-200",
  gold:
    "border border-amber-500 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-amber-950 font-bold shadow-xs dark:from-amber-500 dark:via-amber-400 dark:to-amber-500 dark:text-zinc-950",
  crimson:
    "border border-rose-700 bg-rose-700 text-white font-bold shadow-xs dark:border-rose-500 dark:bg-rose-800",
  ink:
    "border border-amber-500/40 bg-zinc-950/90 text-amber-300 shadow-inner dark:border-amber-400/50",
};

const SIZE_STYLES: Record<ChipSize, string> = {
  sm: "h-5 px-2 text-[10px] gap-1 rounded-md",
  md: "h-6 px-2.5 text-xs gap-1.5 rounded-lg",
};

export function Chip({
  variant = "default",
  size = "md",
  icon,
  children,
  className = "",
  ...props
}: ChipProps) {
  const isTicket = variant === "ticket";

  return (
    <span
      className={`relative inline-flex items-center justify-center font-medium select-none whitespace-nowrap shrink-0 transition-colors duration-150 ${
        VARIANT_STYLES[variant]
      } ${SIZE_STYLES[size]} ${isTicket ? "font-mono" : ""} ${className}`}
      {...props}
    >
      {/* Decorative ticket notch for ticket variant */}
      {isTicket && (
        <>
          <span
            aria-hidden="true"
            className="absolute -left-1 top-1/2 h-2 w-1 -translate-y-1/2 rounded-r-full bg-[#fff5f2] dark:bg-[#080918]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-1 top-1/2 h-2 w-1 -translate-y-1/2 rounded-l-full bg-[#fff5f2] dark:bg-[#080918]"
          />
        </>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{children}</span>
    </span>
  );
}
