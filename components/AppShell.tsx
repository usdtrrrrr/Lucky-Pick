"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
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

  return (
    <div
      className={`flex flex-col bg-zinc-50 text-zinc-950 transition-colors duration-150 dark:bg-zinc-950 dark:text-zinc-50 ${
        viewportLocked ? "h-dvh overflow-hidden" : "min-h-screen"
      }`}
    >
      <header className="sticky top-0 z-30 shrink-0 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-6">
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
                      className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-emerald-600 dark:bg-emerald-400"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <SoundToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        className={`mx-auto flex w-full max-w-6xl flex-1 flex-col ${
          viewportLocked
            ? "min-h-0 overflow-hidden px-4 py-3 sm:px-6"
            : "px-6 py-8"
        }`}
      >
        {children}
      </main>
    </div>
  );
}
