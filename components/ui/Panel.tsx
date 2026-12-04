import type { HTMLAttributes, ReactNode } from "react";

export type PanelVariant = "cabinet" | "ink" | "ticket" | "glass" | "card";

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: PanelVariant;
  rivets?: boolean;
  goldTrim?: boolean;
  children: ReactNode;
}

const VARIANT_CONTAINER: Record<PanelVariant, string> = {
  cabinet:
    "border-4 border-rose-800 bg-rose-700/10 shadow-lg dark:border-rose-950 dark:bg-rose-950/20",
  ink:
    "border-2 border-amber-600/40 bg-zinc-950/90 text-zinc-100 shadow-xl dark:border-amber-400/30",
  ticket:
    "border-2 border-dashed border-amber-600/50 bg-[#fffdf8] text-zinc-900 shadow-md dark:border-amber-400/40 dark:bg-[#151726] dark:text-zinc-100",
  glass:
    "border border-white/40 bg-white/70 backdrop-blur-md shadow-md dark:border-white/10 dark:bg-zinc-900/70",
  card:
    "border-2 border-rose-200 bg-white text-zinc-900 shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100",
};

export function Panel({
  variant = "cabinet",
  rivets = false,
  goldTrim = false,
  children,
  className = "",
  ...props
}: PanelProps) {
  const isTicket = variant === "ticket";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${VARIANT_CONTAINER[variant]} ${
        goldTrim ? "ring-2 ring-amber-400/60 dark:ring-amber-400/40" : ""
      } ${className}`}
      {...props}
    >
      {/* Corner metallic rivets for cabinet/ink variants */}
      {rivets && (
        <>
          <span
            aria-hidden="true"
            className="absolute top-2 left-2 z-10 h-2 w-2 rounded-full border border-zinc-700 bg-zinc-500 shadow-xs dark:bg-zinc-600"
          />
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 z-10 h-2 w-2 rounded-full border border-zinc-700 bg-zinc-500 shadow-xs dark:bg-zinc-600"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-2 z-10 h-2 w-2 rounded-full border border-zinc-700 bg-zinc-500 shadow-xs dark:bg-zinc-600"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-2 right-2 z-10 h-2 w-2 rounded-full border border-zinc-700 bg-zinc-500 shadow-xs dark:bg-zinc-600"
          />
        </>
      )}

      {/* Ticket side notches for ticket variant */}
      {isTicket && (
        <>
          <span
            aria-hidden="true"
            className="absolute -left-2.5 top-1/2 h-5 w-3 -translate-y-1/2 rounded-r-full bg-[#fff5f2] dark:bg-[#080918]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-2.5 top-1/2 h-5 w-3 -translate-y-1/2 rounded-l-full bg-[#fff5f2] dark:bg-[#080918]"
          />
        </>
      )}

      {children}
    </div>
  );
}
