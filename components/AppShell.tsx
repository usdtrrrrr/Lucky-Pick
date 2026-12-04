"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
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

  return (
    <div
      className={`flex flex-col bg-zinc-50 text-zinc-950 transition-colors duration-150 dark:bg-zinc-950 dark:text-zinc-50 ${
        viewportLocked ? "h-dvh overflow-hidden" : "min-h-screen"
      }`}
    >
      <header className="sticky top-0 z-30 shrink-0 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
        {isHeaderCollapsed ? (
          <div
            className={`flex h-7 items-center justify-between gap-4 ${
              viewportLocked ? "w-full px-3 sm:px-4" : "mx-auto max-w-6xl px-6"
            }`}
          >
            <Link
              href="/"
              className="font-mono text-xs font-semibold tracking-tight text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              lucky-pick
            </Link>
            <button
              type="button"
              onClick={toggleHeaderCollapsed}
              aria-expanded={false}
              aria-label="Expand navigation header"
              className="inline-flex h-5 items-center gap-1 rounded px-2 text-[11px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:outline-emerald-400"
            >
              <span className="hidden sm:inline">Show nav</span>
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
              className="font-mono text-sm font-semibold tracking-tight text-zinc-950 transition-opacity hover:opacity-80 whitespace-nowrap shrink-0 dark:text-zinc-50"
            >
              lucky-pick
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
                    className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isActive
                        ? "text-zinc-950 dark:text-zinc-50"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    {item.label}
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-emerald-600 dark:bg-emerald-400"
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </header>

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
