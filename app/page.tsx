import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components";

const SCAFFOLD_DIRECTORIES = [
  { path: "app/", role: "Next.js App Router pages, layouts, and route handlers" },
  { path: "components/", role: "Shared UI primitives, layout shells, and list manager views" },
  { path: "modes/", role: "Self-contained pick mode modules registered through a unified contract" },
  { path: "lib/repositories/", role: "Interface-driven data access layer (JSON mock now, Supabase later)" },
  { path: "lib/auth/", role: "Stubbed authentication provider behind an AuthProvider interface" },
  { path: "data/", role: "Static JSON seed datasets backing the mock repositories" },
  { path: "hooks/", role: "Reusable React client hooks for auth, theme, and repository consumers" },
  { path: "types/", role: "Shared TypeScript domain and contract definitions" },
  { path: "report/", role: "Generated build, architecture, and verification reports" },
] as const;

export default function HomePage() {
  return (
    <AppShell>
      <section className="max-w-3xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
              lucky-pick
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Manage weighted item pools in the list manager module. All data
              flows through the swappable repository layer.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/pick"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
            >
              <span>Run a Pick</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/lists"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
            >
              <span>Manage Lists</span>
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 px-5 py-3 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Workspace architecture
          </div>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {SCAFFOLD_DIRECTORIES.map((entry) => (
              <li
                key={entry.path}
                className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <code className="w-40 shrink-0 font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {entry.path}
                </code>
                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                  {entry.role}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
