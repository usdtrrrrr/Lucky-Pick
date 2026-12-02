# Product Requirements Document (PRD) — `lucky-pick`

- **Product Name:** `lucky-pick`
- **Version:** `0.1.0`
- **Stack:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Framer Motion (`motion/react`)
- **Architecture Reference:** `RULES.md`

---

## 1. Overview & Vision

`lucky-pick` is a modular web application for managing reusable, weighted option lists ("pools") and running fair, customizable random selections across pluggable pick modes.

The application is built incrementally with strict architectural boundaries:
- **UI and hooks** talk only to typed repository and auth interfaces.
- **Persistence** starts with a local JSON + `localStorage` mock layer and is engineered for a single-point swap to Supabase.
- **Pick modes** live as isolated modules under `modes/` behind a shared registry contract.

---

## 2. Target Users & Core Use Cases

- **Teams & Facilitators:** Randomizing standup order, code reviewers, sprint demos, or team lunch spots with optional weights.
- **Educators & Event Hosts:** Running giveaways, raffles, or classroom cold-calling from pasted rosters.
- **Everyday Decision-Makers:** Maintaining reusable lists of restaurants, movies, or tasks and adjusting odds per item.

---

## 3. Functional Requirements

### 3.1 Implemented Scope (v0.1)

#### A. Application Shell & Theme (`app/`, `components/AppShell.tsx`, `components/ThemeToggle.tsx`)
- Three-zone sticky top navigation bar: brand wordmark (`lucky-pick`), single-line navigation links (`Overview`, `Lists`), and a dark/light theme toggle.
- Light and dark mode support via Tailwind CSS v4 class variant (`@custom-variant dark`), synced to `document.documentElement` and persisted in `localStorage` (`lucky-pick:theme`), respecting system preference on first visit.
- Clean overview page (`/`) linking directly to `/lists` and summarizing workspace structure.

#### B. List Manager Module (`/lists`, `components/lists/`, `hooks/usePools.ts`)
- **List CRUD:**
  - Create a new list with a required name and optional description.
  - Select between lists from a responsive sidebar showing per-list item counts.
  - Inline-rename lists (both in the sidebar and in the detail header, plus editing description).
  - Delete lists using inline confirmation controls (no browser `alert`/`confirm` dialogs).
- **Item CRUD & Weighting:**
  - Add single items with a required label and optional positive numeric weight (defaults to `1` when omitted).
  - Bulk paste multiple items (one per line) with optional per-line weights using comma (`,`), pipe (`|`), or tab (`\t`) delimiters (e.g. `Ramen, 3`), plus an optional default weight and live parsed preview before importing.
  - Inline-edit any item's label and optional weight.
  - Remove individual items with immediate persistence.
  - Display computed total list weight and per-item selection share percentage (`weight / totalWeight`) using tabular monospace numerals.
  - Live client-side search filter for items within the active list.
- **States & Motion:**
  - Loading skeleton, empty workspace state, empty list state, empty search state, and inline error banner.
  - Smooth compositor-only Framer Motion transitions (`opacity`, `y`, `scale`, `layout="position"`) wrapped in `<MotionConfig reducedMotion="user">`.

#### C. Swappable Repository Layer (`lib/repositories/`)
- All data access flows through async repository interfaces (`PoolRepository`, `PickHistoryRepository`) obtained from `getRepositories()`.
- Concrete `JsonPoolRepository` hydrates from `localStorage` (`lucky-pick:pools:v1`) on browser load, writes on every `create`, `update`, and `delete`, stays SSR-safe when `window` is undefined, and validates stored records to fall back to `data/pools.mock.json` if storage is empty or corrupt.
- `JsonPickHistoryRepository` is scaffolded against `data/pick-history.mock.json` for upcoming pick modes.

#### D. Stubbed Authentication Layer (`types/auth.ts`, `lib/auth/`, `hooks/useAuth.ts`)
- Provider-agnostic `AuthProvider` interface (`getSession`, `getCurrentUser`, `signIn`, `signOut`, `onAuthStateChange`).
- Deterministic in-memory `StubAuthProvider` exposed via `getAuthProvider()` and consumed through `useAuth()`.

---

### 3.2 Planned Roadmap (Not Yet Implemented)

1. **Pick Modes (`modes/`):**
   - Register pluggable modes via `modes/index.ts` (`ModeDefinition`), such as Weighted Random Draw, Spin Wheel, Elimination Rounds, and Team/Group Generator.
   - Each mode operates on any saved `Pool` and records outcomes through `PickHistoryRepository`.
2. **Pick History & Results View:**
   - Dedicated hook and UI to inspect past `PickRecord` entries per pool and clear history.
3. **Supabase Backend & Authentication Migration:**
   - Add `supabase-pool.repository.ts` and `supabase-pick-history.repository.ts` implementing the existing interfaces and wire them into `createRegistry("supabase")` in `lib/repositories/index.ts`.
   - Add `SupabaseAuthProvider` in `lib/auth/` and switch via `NEXT_PUBLIC_DATA_PROVIDER="supabase"` without modifying UI components, hooks, or modes.

---

## 4. Core Domain Models (`types/`)

| Entity | Key Fields | Purpose |
| :--- | :--- | :--- |
| `Pool` | `id`, `ownerId`, `name`, `description?`, `items: PoolItem[]`, `createdAt`, `updatedAt` | Named list of pickable items owned by a user. |
| `PoolItem` | `id`, `label`, `weight?`, `metadata?` | Individual entry inside a pool; default effective weight is `1`. |
| `PickRecord` | `id`, `poolId`, `modeId`, `selectedItemIds`, `pickedByUserId`, `createdAt` | Immutable record of a completed pick event. |
| `ModeDefinition` | `id`, `name`, `description`, `enabled` | Registration contract for pluggable pick modes. |
| `AuthUser` / `AuthSession` | `id`, `email`, `displayName`, `accessToken`, `expiresAt` | Provider-agnostic user and session models. |

---

## 5. Non-Functional & Engineering Constraints (`RULES.md`)

- **Strict Modularity:** Every top-level folder (`app/`, `components/`, `modes/`, `lib/`, `data/`, `hooks/`, `types/`, `report/`) enforces strict import boundaries. UI and hooks never import concrete `json-*.repository.ts` files or `data/*.mock.json`.
- **300-Line File Cap:** Enforced automatically via ESLint (`max-lines: 300`). Files approaching 220–250 lines are split into cohesive subcomponents or pure helper modules.
- **Type Safety:** TypeScript `strict: true` with zero `any` types; `npm run lint` executes both `eslint .` and `tsc --noEmit`.
- **Accessibility & UX:** WCAG AA contrast in both light and dark modes, visible keyboard focus states, single-line controls, tabular numerals for numeric data, and `prefers-reduced-motion` support.
- **Verification & Reporting:** Every milestone passes `npm run lint` and `npm run build` cleanly and records timestamped verification output under `report/`.
