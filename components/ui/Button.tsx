"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "gold"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg" | "icon" | "arcade-giant";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  icon?: ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    "border-2 border-rose-800 bg-gradient-to-b from-rose-500 via-rose-600 to-rose-700 text-white shadow-[0_4px_0_#881337] hover:brightness-105 active:translate-y-1 active:shadow-[0_1px_0_#881337] dark:border-rose-950 dark:from-rose-500 dark:via-rose-600 dark:to-rose-800 dark:shadow-[0_4px_0_#4c0519] dark:active:shadow-[0_1px_0_#4c0519]",
  secondary:
    "border-2 border-zinc-300 bg-gradient-to-b from-white via-zinc-50 to-zinc-100 text-zinc-900 shadow-[0_4px_0_#cbd5e1] hover:brightness-102 active:translate-y-1 active:shadow-[0_1px_0_#cbd5e1] dark:border-amber-400/80 dark:bg-gradient-to-b dark:from-[#181a2e] dark:via-[#101222] dark:to-[#090a16] dark:text-[#fffbeb] dark:shadow-[0_4px_0_#451a03] dark:hover:brightness-110 dark:active:shadow-[0_1px_0_#451a03]",
  gold:
    "border-2 border-amber-600 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-zinc-950 shadow-[0_4px_0_#92400e] hover:brightness-105 active:translate-y-1 active:shadow-[0_1px_0_#92400e] dark:border-amber-500 dark:from-amber-400 dark:to-amber-600 dark:shadow-[0_4px_0_#78350f] dark:active:shadow-[0_1px_0_#78350f]",
  ghost:
    "border-2 border-dashed border-rose-400/50 bg-rose-500/5 text-rose-800 hover:bg-rose-500/10 active:translate-y-0.5 dark:border-rose-500/40 dark:text-rose-200 dark:hover:bg-rose-500/15",
  danger:
    "border-2 border-red-800 bg-gradient-to-b from-red-600 to-red-800 text-white shadow-[0_4px_0_#450a0a] hover:brightness-105 active:translate-y-1 active:shadow-[0_1px_0_#450a0a]",
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-9 px-4 text-xs font-semibold gap-2 rounded-xl",
  lg: "h-11 px-5 text-sm font-bold gap-2.5 rounded-xl",
  icon: "h-9 w-9 p-0 flex items-center justify-center rounded-xl",
  "arcade-giant":
    "h-13 px-7 text-base font-extrabold tracking-wider gap-3 rounded-2xl uppercase",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      children,
      icon,
      className = "",
      disabled,
      type = "button",
      ...props
    },
    ref
  ) {
    const isGhost = variant === "ghost";

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={`relative inline-flex items-center justify-center select-none font-sans transition-all duration-100 ease-out cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080918] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:active:translate-y-0 ${
          VARIANT_STYLES[variant]
        } ${SIZE_STYLES[size]} ${className}`}
        {...props}
      >
        {/* Top glossy sheen reflex for glossy arcade look */}
        {!isGhost && !disabled && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0.5 inset-x-1.5 h-[38%] rounded-t-lg bg-gradient-to-b from-white/35 to-transparent"
          />
        )}
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="truncate">{children}</span>
      </button>
    );
  }
);
