import { AppShell } from "@/components";

const SCAFFOLD_DIRECTORIES = [
  { path: "app/", role: "Next.js App Router pages, layouts, and route handlers" },
  { path: "components/", role: "Shared, feature-agnostic UI primitives and layout shells" },
  { path: "modes/", role: "Self-contained pick mode modules registered through a unified contract" },
  { path: "lib/repositories/", role: "Interface-driven data access layer (JSON mock now, Supabase later)" },
  { path: "lib/auth/", role: "Stubbed authentication provider behind an AuthProvider interface" },
  { path: "data/", role: "Static JSON seed datasets backing the mock repositories" },
  { path: "hooks/", role: "Reusable React client hooks for auth and repository consumers" },
  { path: "types/", role: "Shared TypeScript domain and contract definitions" },
  { path: "report/", role: "Generated build, architecture, and verification reports" },
] as const;

export default function HomePage() {
  return (
    <AppShell>
      <section className="max-w-2xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
            lucky-pick
          </h1>
          <p className="text-sm leading-relaxed text-neutral-600">
            Project scaffold initialized with Next.js App Router, TypeScript,
            Tailwind CSS, a swappable repository layer, and a stubbed auth
            interface. Feature implementation has not started yet.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <div className="border-b border-neutral-200 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-neutral-500">
            Directory Structure
          </div>
          <ul className="divide-y divide-neutral-200">
            {SCAFFOLD_DIRECTORIES.map((entry) => (
              <li
                key={entry.path}
                className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <code className="w-40 shrink-0 font-mono text-xs font-medium text-neutral-900">
                  {entry.path}
                </code>
                <span className="text-xs text-neutral-600">{entry.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
