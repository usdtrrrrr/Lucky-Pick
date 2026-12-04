# Pick Modes Registry & Weighted Random Draw Report — lucky-pick

- **Report File:** `report/pick-modes-weighted-draw-report-2026-12-02T07-15-06-036Z.md`
- **Generated At (UTC):** `2026-12-02T07:15:06.057Z`

---

## 1. Audit Findings & Fixes

- **`lib/repositories/json-pick-history.repository.ts`:** Previously in-memory only with no `localStorage` persistence, SSR guard, or corruption recovery. Added SSR-safe hydration on load (`lucky-pick:pick-history:v1`), persistence on every `create` and `clearByPoolId`, and strict runtime schema validation falling back to `data/pick-history.mock.json` on empty or corrupt storage.
- **`types/domain.ts` & `types/index.ts`:** Closed gaps on `PickRecord` / `CreatePickRecordInput` (added optional `selectedItemLabels` snapshot and `metadata`) and `ModeDefinition` (added `supportsWeights`, `minItems`, `run`, plus pure `ModeOptions` and `ModePickResult` contracts with zero React/runtime dependencies).
- **`modes/` & `app/pick/page.tsx`:** Implemented `modes/registry.ts` + `modes/index.ts` registry, pluggable `modes/weighted-draw/` mode (crypto-backed weighted selection + Framer Motion draw feedback), `hooks/usePickHistory.ts`, `modes/PickHistoryPanel.tsx`, `modes/PickWorkspace.tsx`, and thin `app/pick/page.tsx` route linked from `AppShell`.

---

## 2. Literal Output of Pick Persistence & Mode Registry Verification Script

```text
=== 1. Verify Pick Modes Registry & Weighted Random Draw ===
PASS: Registry lists 1 enabled mode(s): [weighted-draw].

=== 2. SSR-safe check for JsonPickHistoryRepository (window is undefined) ===
PASS: SSR findAll() returned 1 seed pick record(s) without throwing.

=== 3. Simulate browser localStorage & empty-storage seed fallback ===
PASS: Empty storage hydrated 1 seed record(s) into "lucky-pick:pick-history:v1".

=== 4. Create saved Pool, run Weighted Draw, record pick, reload adapter ===
Recorded pick: id=pick_mx5sj9a8_2jq3gc3x, poolId=pool_mx5sj9a6_m92wzzbv, labels=[Underdog, Heavy Favorite]
PASS: Reloaded adapter preserved pick pick_mx5sj9a8_2jq3gc3x for pool "Weighted Demo Pool" with labels & metadata intact.

=== 5. Clear pool history, reload adapter, confirm clear persists ===
PASS: Cleared 1 pick(s) for pool pool_mx5sj9a6_m92wzzbv; fresh adapter confirmed 0 records remain.

=== 6. Corrupt JSON & invalid PickRecord schema fallback to seed data ===
PASS: Malformed JSON recovered to 1 seed pick record(s).
PASS: Invalid PickRecord schema recovered to 1 seed pick record(s).

ALL PICK MODE & HISTORY PERSISTENCE CHECKS PASSED.
```

---

## 3. Literal Terminal Output of `npm run lint`

```text

> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

---

## 4. Literal Terminal Output of `npm run build`

```text

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 74ms

  Creating an optimized production build ...
✓ Compiled successfully in 4.1s
  Running TypeScript ...
  Finished TypeScript in 5.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 377ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick


○  (Static)  prerendered as static content
```

---

## 5. Boundary & 300-Line Cap Verification

- **Import boundary violations:** 0 (PASS)

```text
  49 lines  app/layout.tsx
  17 lines  app/lists/page.tsx
  73 lines  app/page.tsx
  18 lines  app/pick/page.tsx
  76 lines  components/AppShell.tsx
  67 lines  components/ThemeToggle.tsx
  10 lines  components/index.ts
 151 lines  components/lists/BulkPastePanel.tsx
 181 lines  components/lists/ItemRow.tsx
 233 lines  components/lists/ListDetailPanel.tsx
 182 lines  components/lists/ListHeader.tsx
 171 lines  components/lists/ListManager.tsx
 214 lines  components/lists/ListSidebar.tsx
 145 lines  components/lists/ListSidebarItem.tsx
   8 lines  components/lists/index.ts
  29 lines  eslint.config.mjs
  16 lines  hooks/index.ts
  50 lines  hooks/useAuth.ts
 152 lines  hooks/usePickHistory.ts
 269 lines  hooks/usePools.ts
  92 lines  hooks/useTheme.ts
  15 lines  lib/auth/index.ts
  86 lines  lib/auth/stub-auth.ts
  85 lines  lib/lists/parse-bulk-items.ts
  74 lines  lib/lists/pool-item-mutations.ts
  62 lines  lib/repositories/index.ts
 130 lines  lib/repositories/json-pick-history.repository.ts
 165 lines  lib/repositories/json-pool.repository.ts
  62 lines  lib/repositories/json-store.ts
  35 lines  lib/repositories/repository.interface.ts
 150 lines  modes/PickHistoryPanel.tsx
 243 lines  modes/PickWorkspace.tsx
  15 lines  modes/index.ts
  13 lines  modes/mode-module.interface.ts
  24 lines  modes/registry.ts
 292 lines  modes/weighted-draw/WeightedDrawView.tsx
  27 lines  modes/weighted-draw/index.ts
 110 lines  modes/weighted-draw/weighted-draw.logic.ts
   8 lines  next.config.ts
   8 lines  postcss.config.mjs
  37 lines  types/auth.ts
  76 lines  types/domain.ts
  23 lines  types/index.ts
```

---

## 6. Project Folder Tree

```text
lucky-pick/
├── app/
│   ├── lists/
│   │   └── page.tsx
│   ├── pick/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── lists/
│   │   ├── BulkPastePanel.tsx
│   │   ├── index.ts
│   │   ├── ItemRow.tsx
│   │   ├── ListDetailPanel.tsx
│   │   ├── ListHeader.tsx
│   │   ├── ListManager.tsx
│   │   ├── ListSidebar.tsx
│   │   └── ListSidebarItem.tsx
│   ├── AppShell.tsx
│   ├── index.ts
│   └── ThemeToggle.tsx
├── data/
│   ├── pick-history.mock.json
│   └── pools.mock.json
├── hooks/
│   ├── index.ts
│   ├── useAuth.ts
│   ├── usePickHistory.ts
│   ├── usePools.ts
│   └── useTheme.ts
├── lib/
│   ├── auth/
│   │   ├── index.ts
│   │   └── stub-auth.ts
│   ├── lists/
│   │   ├── parse-bulk-items.ts
│   │   └── pool-item-mutations.ts
│   └── repositories/
│       ├── index.ts
│       ├── json-pick-history.repository.ts
│       ├── json-pool.repository.ts
│       ├── json-store.ts
│       └── repository.interface.ts
├── modes/
│   ├── weighted-draw/
│   │   ├── index.ts
│   │   ├── weighted-draw.logic.ts
│   │   └── WeightedDrawView.tsx
│   ├── index.ts
│   ├── mode-module.interface.ts
│   ├── PickHistoryPanel.tsx
│   ├── PickWorkspace.tsx
│   └── registry.ts
├── report/
│   ├── init-build-report-2026-12-02T06-08-06-821Z.md
│   ├── list-manager-report-2026-12-02T06-18-04-182Z.md
│   ├── persistence-verification-report-2026-12-02T06-29-59-230Z.md
│   └── pick-modes-weighted-draw-report-2026-12-02T07-15-06-036Z.md
├── types/
│   ├── auth.ts
│   ├── domain.ts
│   └── index.ts
├── .env.example
├── .gitignore
├── bun.lock
├── eslint.config.mjs
├── metadata.json
├── next-env.d.ts
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── PRD.md
├── RULES.md
├── tsconfig.json
└── tsconfig.tsbuildinfo
```
