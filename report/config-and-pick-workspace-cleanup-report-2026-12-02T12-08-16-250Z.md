# Config & PickWorkspace Cleanup Report

Generated: 2026-12-02T12:08:16.250Z

## Summary of Changes
1. Trimmed `next.config.ts` from 27 lines to 10 lines by removing `getAppHostOrigin()` and redundant `allowedDevOrigins` entries (`"*.run.app"`, `"localhost"`, `"127.0.0.1"`), keeping only `reactStrictMode` and `allowedDevOrigins: ["**.run.app"]` with a one-line justification comment for each.
2. Split `modes/PickWorkspace.tsx` (281 lines → 168 lines) into:
   - `modes/usePickWorkspaceState.ts` (93 lines) — mode-local hook for pool/mode selection, derived state, and pick history integration.
   - `modes/PickWorkspaceSidebar.tsx` (114 lines) — saved list and pick mode selector sidebar subcomponent.

## Full Contents of `next.config.ts`
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enforces React Strict Mode checks in development regardless of framework defaults.
  reactStrictMode: true,
  // Permits Next.js dev asset requests proxied from Cloud Run preview origins (*.run.app).
  allowedDevOrigins: ["**.run.app"],
};

export default nextConfig;
```

## Line Count of Every File in `modes/`
```text
   37 modes/index.ts
   12 modes/mode-module.interface.ts
  149 modes/PickHistoryPanel.tsx
  114 modes/PickWorkspaceSidebar.tsx
  168 modes/PickWorkspace.tsx
   20 modes/registry.ts
   31 modes/spin-wheel/index.ts
  224 modes/spin-wheel/spin-wheel.logic.ts
  138 modes/spin-wheel/SpinWheelSvg.tsx
  245 modes/spin-wheel/SpinWheelView.tsx
   93 modes/usePickWorkspaceState.ts
   26 modes/weighted-draw/index.ts
  109 modes/weighted-draw/weighted-draw.logic.ts
  291 modes/weighted-draw/WeightedDrawView.tsx
 1657 total
```

## Literal `npm run lint` Output
```text

> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## Literal `npm run build` Output
```text

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 50ms

  Creating an optimized production build ...
✓ Compiled successfully in 503ms
  Running TypeScript ...
  Finished TypeScript in 4.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 375ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick


○  (Static)  prerendered as static content
```
