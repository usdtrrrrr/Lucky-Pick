# RULES.md — Engineering & Architecture Guidelines for `lucky-pick`

This document defines the mandatory conventions for organizing code, enforcing file size limits, structuring modules, and implementing the repository and authentication layers in `lucky-pick`.

---

## 1. Code Organization

Every top-level directory has a single, clear responsibility. Do not mix concerns across boundaries.

```text
app/                Next.js App Router entry points (layouts, pages, route handlers, global CSS)
components/         Shared, feature-agnostic UI primitives and layout shells
modes/              Self-contained pick mode modules registered through the mode registry
lib/
  auth/             Authentication provider factory and concrete implementations (stubbed now)
  repositories/     Data access interfaces, JSON mock implementations, and future Supabase adapters
data/               Static JSON seed datasets consumed exclusively by mock repositories
hooks/              Reusable client-side React hooks (`"use client"`)
types/              Shared TypeScript domain models, DTOs, and cross-cutting interfaces
report/             Timestamped build, audit, and verification reports
```

### Boundary Rules
- **`app/` stays thin.** Route files compose layouts, load data through repositories or hooks, and delegate rendering to `components/` or `modes/`. Avoid embedding business logic directly in page files.
- **`components/` stays domain-agnostic.** Components here must not import directly from `modes/` or concrete `lib/repositories/json-*.ts` files.
- **`modes/` stays isolated.** Each future pick mode lives in its own subfolder under `modes/<mode-name>/` with a single entry file and registers itself through `modes/index.ts`. Modes must never import internal files from sibling modes.
- **`data/` is private to mock adapters.** Only `lib/repositories/json-*.ts` files may import `data/*.mock.json`. UI components, pages, hooks, and modes must never import mock JSON files directly.
- **`types/` has zero runtime dependencies.** Files in `types/` contain only TypeScript interfaces, types, and enums—no side effects, no React imports, no repository imports.

---

## 2. Maximum File Length (300 Lines)

- **Hard limit:** Every `.ts`, `.tsx`, `.js`, and `.mjs` source file **must not exceed 300 lines** (including blank lines and comments).
- **Automated enforcement:** ESLint enforces `"max-lines": ["error", { "max": 300, "skipBlankLines": false, "skipComments": false }]`. Any file over 300 lines fails `npm run lint`.
- **Decomposition guideline:** Once a file approaches **220–250 lines**, proactively split it along cohesive responsibilities:
  - Extract pure domain logic and calculations into a dedicated helper module.
  - Extract stateful React logic into a custom hook under `hooks/` (or a mode-local hook).
  - Split large UI components into focused subcomponents.
  - Keep repository implementations separated by aggregate root (`json-pool.repository.ts`, `json-pick-history.repository.ts`, etc.).

---

## 3. Module Conventions

### File Naming
- **React Components:** `PascalCase.tsx` (e.g., `components/AppShell.tsx`).
- **React Hooks:** `camelCase.ts` prefixed with `use` (e.g., `hooks/useAuth.ts`).
- **Interfaces & Contracts:** `kebab-case.interface.ts` (e.g., `lib/repositories/repository.interface.ts`).
- **Concrete Adapters / Utilities:** `kebab-case.ts` (e.g., `lib/repositories/json-pool.repository.ts`, `lib/auth/stub-auth.ts`).
- **Mock Seed Files:** `kebab-case.mock.json` (e.g., `data/pools.mock.json`).
- **Report Files:** All report files in `report/` must use timestamp-first naming: `YYYY-MM-DDTHH-mm-ssZ-<name>.md` (e.g., `report/2026-12-03T06-13-39Z-plinko-mode-report.md`). Every report must include the literal output of `git diff --stat` against the previous commit.
- **Barrel Exports:** `index.ts` at each directory root (`components/`, `hooks/`, `modes/`, `types/`, `lib/auth/`, `lib/repositories/`).

### Imports & Path Aliases
- Use the `@/*` path alias for all cross-directory imports (e.g., `import { getRepositories } from "@/lib/repositories";`).
- Use relative imports (`./...`) only for sibling files inside the same module folder.
- Prefer `import type { ... }` for type-only imports to keep runtime bundles minimal.
- Never create circular imports across top-level directories.

### Next.js App Router & TypeScript
- **Server Components by default.** Only add `"use client"` at the top of a file when it genuinely uses React hooks, browser APIs, or interactive event handlers.
- **Strict TypeScript:** `strict: true` is mandatory. Avoid `any`; use `unknown` with explicit narrowing or concrete interfaces from `@/types`.
- **Styling:** Use Tailwind CSS utility classes exclusively. Do not add ad-hoc CSS files or inline `style` objects when Tailwind utilities express the same layout.

---

## 4. Repository Pattern & Swapping to Supabase

All persistence goes through typed repository interfaces so the backing store can transition from local JSON mocks to Supabase without modifying `app/`, `components/`, `hooks/`, or `modes/`.

### Architecture
1. **Interfaces (`lib/repositories/repository.interface.ts`):**
   - `CrudRepository<TEntity, TCreate, TUpdate>` defines standard async CRUD operations.
   - Domain interfaces (`PoolRepository`, `PickHistoryRepository`) extend or specialize CRUD contracts with domain queries (`findByOwner`, `findByPoolId`, `clearByPoolId`).
   - All repository methods return `Promise<...>` even when backed by synchronous JSON mocks so callers are already async-ready for Supabase network calls.
2. **JSON Mock Adapters (`lib/repositories/json-*.repository.ts`):**
   - Load seed data from `data/*.mock.json`.
   - Clone objects via `structuredClone` (`json-store.ts`) on read and write so mutations in memory cannot corrupt imported seed fixtures or leak shared references.
3. **Composition Root (`lib/repositories/index.ts`):**
   - Consumers call `getRepositories()` and depend only on `RepositoryRegistry` and the repository interfaces.
   - Provider selection is controlled in one place via `NEXT_PUBLIC_DATA_PROVIDER` (`"json"` by default, `"supabase"` when migrated).

### How to Swap to Supabase Later
1. Create Supabase adapter implementations in `lib/repositories/` (e.g., `supabase-pool.repository.ts`, `supabase-pick-history.repository.ts`) implementing `PoolRepository` and `PickHistoryRepository`.
2. Wire those adapters inside `createRegistry("supabase")` in `lib/repositories/index.ts`.
3. Implement `SupabaseAuthProvider` in `lib/auth/supabase-auth.ts` conforming to `AuthProvider` (`types/auth.ts`) and register it in `lib/auth/index.ts`.
4. Set `NEXT_PUBLIC_DATA_PROVIDER="supabase"` along with Supabase environment variables—zero changes required in UI components, hooks, or mode logic.

---

## 5. Stubbed Authentication Contract

- `types/auth.ts` defines the provider-agnostic `AuthProvider` interface (`getSession`, `getCurrentUser`, `signIn`, `signOut`, `onAuthStateChange`).
- `lib/auth/stub-auth.ts` provides `StubAuthProvider`, a deterministic in-memory implementation for local scaffolding and testing.
- `hooks/useAuth.ts` consumes `getAuthProvider()` strictly through the `AuthProvider` interface, keeping auth state management decoupled from any specific identity vendor.

---

## 6. Git Workflow & Reporting

- **Commit After Each Task:** After completing each task (including verification and generating its report), commit all intended changes to git with a clear, descriptive commit message so every task maps cleanly to a commit in history.
- **Report `git diff --stat` Requirement:** Every report in `report/` must include the literal output of `git diff --stat` against the previous commit (`git diff --stat` before committing or `git diff --stat HEAD~1` after committing the task changes).
- **Ignored Artifacts:** Never force-add `node_modules/`, `.next/`, or local `.env*` files listed in `.gitignore`.
