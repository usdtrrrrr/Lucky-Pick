"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import {
  readFocusModeSnapshot,
  subscribeFocusMode,
} from "@/lib/pick/focus-session";
import {
  readHeaderCollapsedSnapshot,
  subscribeHeaderCollapsed,
  toggleHeaderCollapsed,
} from "@/lib/pick/header-session";
import { SoundToggle } from "./SoundToggle";
import { ThemeToggle } from "./ThemeToggle";

interface AppShellProps {
  children: ReactNode;
  viewportLocked?: boolean;
}

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/lists", label: "Lists" },
  { href: "/pick", label: "Pick" },
] as const;

export function AppShell({
  children,
  viewportLocked = false,
}: AppShellProps) {
  const pathname = usePathname();
  const isHeaderCollapsed = useSyncExternalStore(
    subscribeHeaderCollapsed,
    readHeaderCollapsedSnapshot,
    () => false
  );
  const isFocusMode = useSyncExternalStore(
    subscribeFocusMode,
    readFocusModeSnapshot,
    () => false
  );

  const hideHeader = pathname.startsWith("/pick") && isFocusMode;

  return (
    <div
      className={`flex flex-col bg-transparent text-zinc-950 transition-colors duration-150 dark:text-amber-50 ${
        viewportLocked ? "h-dvh overflow-hidden" : "min-h-screen"
      }`}
    >
      {!hideHeader && (
        <header className="sticky top-0 z-30 shrink-0 border-b-2 border-rose-200/90 bg-white/95 backdrop-blur-sm shadow-xs dark:border-rose-950 dark:bg-[#0b0d20]/95">
        {isHeaderCollapsed ? (
          <div
            className={`flex h-7 items-center justify-between gap-4 ${
              viewportLocked ? "w-full px-3 sm:px-4" : "mx-auto max-w-6xl px-6"
            }`}
          >
            <Link
              href="/"
              className="font-display text-xs font-bold tracking-wider text-rose-700 transition-colors hover:text-rose-900 dark:text-amber-400 dark:hover:text-amber-300"
            >
              ★ LUCKY PICK
            </Link>
            <button
              type="button"
              onClick={toggleHeaderCollapsed}
              aria-expanded={false}
              aria-label="Expand navigation header"
              className="inline-flex h-5 items-center gap-1 rounded-md border border-rose-200 bg-rose-50/70 px-2 text-[11px] font-semibold text-rose-800 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-amber-300 dark:hover:bg-rose-900/40"
            >
              <span className="hidden sm:inline">Show Nav</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div
            className={`flex h-12 items-center justify-between gap-6 ${
              viewportLocked ? "w-full px-3 sm:px-4" : "mx-auto max-w-6xl px-6"
            }`}
          >
            <Link
              href="/"
              className="flex items-center gap-2 font-display text-base font-extrabold tracking-wider text-rose-700 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 dark:text-amber-400"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-rose-800 bg-gradient-to-b from-rose-500 to-rose-700 text-white shadow-xs font-pixel text-xs font-bold dark:border-rose-950">
                ★
              </span>
              <span>LUCKY PICK</span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-6"
            >
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative py-1 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isActive
                        ? "text-rose-800 dark:text-amber-300"
                        : "text-zinc-600 hover:text-rose-700 dark:text-zinc-300 dark:hover:text-amber-300"
                    }`}
                  >
                    {item.label}
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-rose-600 shadow-xs dark:bg-amber-400"
                      />
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <SoundToggle />
              <ThemeToggle />
              <button
                type="button"
                onClick={toggleHeaderCollapsed}
                aria-expanded={true}
                aria-label="Collapse navigation header"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-zinc-200 bg-white text-zinc-600 shadow-[0_2px_0_#e4e4e7] transition-all hover:bg-zinc-50 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:shadow-[0_2px_0_#09090b] dark:hover:bg-zinc-700"
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </header>
      )}

      <main
        className={
          viewportLocked
            ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden px-2 py-2 sm:px-3 sm:py-2.5"
            : "mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8"
        }
      >
        {children}
      </main>
    </div>
  );
}
