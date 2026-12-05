# Report: Night Theme Contrast Fix, Theme Toggle Consistency, and Contrast Matrix Scan
**Timestamp**: 2026-12-05T08-46-26Z

## 1. Overview & Architectural Changes
- Redefined the `secondary` Button variant in the Night theme from a metallic light gradient to a dark ink style (`dark:from-[#181a2e] dark:via-[#101222] dark:to-[#090a16]`, gold edge `dark:border-amber-400/80`, cream text/icons `dark:text-[#fffbeb]`, shadow `dark:shadow-[0_4px_0_#451a03]`), achieving a 17.89:1 contrast ratio against the background.
- Fixed Theme Toggle consistency so the displayed icon and label indicate the *current* active theme (Moon + "Night" in dark mode; Sun + "Day" in light mode) while the tooltip (`title`) and `aria-label` explain what clicking does ("Switch to Day theme" / "Switch to Night theme").
- Created `scripts/verify/contrast-matrix.ts` verifying worst-case contrast for text and icons across every Button, Chip, and Panel variant in both themes.
- Created `scripts/verify/contrast-scan.ts` extending the contrast audit across all 38 UI chrome classes on `/`, `/lists`, and `/pick` (AppHeader, Navigation, Slim bar, History Edge tab, Pool drawer, Result modal, Focus handle), all passing WCAG AA requirements (>= 4.5:1 text, >= 3.0:1 icons).

---

## 2. Contrast Matrix Script Output (`npx tsx scripts/verify/contrast-matrix.ts`)
```
=== RUNNING WCAG AA CONTRAST RATIO VERIFICATION MATRIX ===
Checking 33 component variants across Day and Night themes...

✓ PASS [DAY] Button (primary) [text]                  | ratio: 4.70:1 (min 4.5:1) | white on rose-600
✓ PASS [DAY] Button (secondary) [text]                | ratio: 17.72:1 (min 4.5:1) | zinc-900 on white
✓ PASS [DAY] Button (gold) [text]                     | ratio: 11.92:1 (min 4.5:1) | zinc-950 on amber-400
✓ PASS [DAY] Button (ghost) [text]                    | ratio: 7.03:1 (min 4.5:1) | rose-800 on page-floor
✓ PASS [DAY] Button (danger) [text]                   | ratio: 4.83:1 (min 4.5:1) | white on red-600
✓ PASS [NIGHT] Button (primary) [text]                | ratio: 4.70:1 (min 4.5:1) | white on rose-600
✓ PASS [NIGHT] Button (secondary) [text]              | ratio: 17.89:1 (min 4.5:1) | cream (#fffbeb) on ink (#101222)
✓ PASS [NIGHT] Button (gold) [text]                   | ratio: 11.92:1 (min 4.5:1) | zinc-950 on amber-400
✓ PASS [NIGHT] Button (ghost) [text]                  | ratio: 12.59:1 (min 4.5:1) | rose-200 on night-bg (#221226)
✓ PASS [NIGHT] Button (danger) [text]                 | ratio: 6.47:1 (min 4.5:1) | white on red-700
✓ PASS [DAY] Chip (default) [text]                    | ratio: 14.89:1 (min 4.5:1) | zinc-800 on white
✓ PASS [DAY] Chip (ticket) [text]                     | ratio: 14.44:1 (min 4.5:1) | amber-950 on amber-50
✓ PASS [DAY] Chip (gold) [text]                       | ratio: 10.39:1 (min 4.5:1) | amber-950 on amber-300
✓ PASS [DAY] Chip (crimson) [text]                    | ratio: 6.29:1 (min 4.5:1) | white on rose-700
✓ PASS [DAY] Chip (ink) [text]                        | ratio: 13.80:1 (min 4.5:1) | amber-300 on zinc-950
✓ PASS [NIGHT] Chip (default) [text]                  | ratio: 13.96:1 (min 4.5:1) | zinc-200 on zinc-900
✓ PASS [NIGHT] Chip (ticket) [text]                   | ratio: 14.50:1 (min 4.5:1) | amber-200 on amber-950 (#20121a)
✓ PASS [NIGHT] Chip (gold) [text]                     | ratio: 11.92:1 (min 4.5:1) | zinc-950 on amber-400
✓ PASS [NIGHT] Chip (crimson) [text]                  | ratio: 8.02:1 (min 4.5:1) | white on rose-800
✓ PASS [NIGHT] Chip (ink) [text]                      | ratio: 13.80:1 (min 4.5:1) | amber-300 on zinc-950
✓ PASS [DAY] Panel (cabinet) [text]                   | ratio: 14.88:1 (min 4.5:1) | zinc-900 on rose-tint (#fae7e6)
✓ PASS [DAY] Panel (ink) [text]                       | ratio: 18.10:1 (min 4.5:1) | zinc-100 on zinc-950
✓ PASS [DAY] Panel (ticket) [text]                    | ratio: 17.43:1 (min 4.5:1) | zinc-900 on ticket-cream (#fffdf8)
✓ PASS [DAY] Panel (glass) [text]                     | ratio: 17.72:1 (min 4.5:1) | zinc-900 on glass-white (#ffffff)
✓ PASS [DAY] Panel (card) [text]                      | ratio: 17.72:1 (min 4.5:1) | zinc-900 on card-white
✓ PASS [NIGHT] Panel (cabinet) [text]                 | ratio: 17.54:1 (min 4.5:1) | zinc-100 on night-rose (#140a1b)
✓ PASS [NIGHT] Panel (ink) [text]                     | ratio: 18.10:1 (min 4.5:1) | zinc-100 on zinc-950
✓ PASS [NIGHT] Panel (ticket) [text]                  | ratio: 16.16:1 (min 4.5:1) | zinc-100 on ticket-night (#151726)
✓ PASS [NIGHT] Panel (glass) [text]                   | ratio: 16.47:1 (min 4.5:1) | zinc-100 on glass-night (#151520)
✓ PASS [NIGHT] Panel (card) [text]                    | ratio: 16.12:1 (min 4.5:1) | zinc-100 on card-night (#18181b)
✓ PASS [DAY] ThemeToggle (Day (Sun icon)) [icon]      | ratio: 3.19:1 (min 3:1) | amber-600 on white
✓ PASS [NIGHT] ThemeToggle (Night (Moon icon)) [icon] | ratio: 12.87:1 (min 3:1) | amber-300 on ink (#101222)
✓ PASS [NIGHT] MarqueeBulb (Lit Bulb) [icon]          | ratio: 7.68:1 (min 3:1) | amber-200 on maroon-bg (#881337)

Results: 33/33 passed.
=== ALL TOKENS MEET OR EXCEED WCAG AA CONTRAST RATIO STANDARDS ===
```

---

## 3. Extended UI Chrome Contrast Scan (`npx tsx scripts/verify/contrast-scan.ts`)
```
=== RUNNING EXTENDED UI CHROME CONTRAST SCAN (DAY & NIGHT) ===
Auditing 38 UI chrome elements across /, /lists, and /pick...

✓ PASS [DAY] Header -> Brand Title [text]                         | ratio: 8.93:1 (min 4.5:1) | rose-900 on day-header-bg
✓ PASS [NIGHT] Header -> Brand Title [text]                       | ratio: 13.36:1 (min 4.5:1) | amber-300 on night-header-bg
✓ PASS [DAY] Header -> Nav Link (active) [text]                   | ratio: 7.97:1 (min 4.5:1) | rose-900 on rose-100
✓ PASS [NIGHT] Header -> Nav Link (active) [text]                 | ratio: 14.18:1 (min 4.5:1) | amber-200 on ink-active
✓ PASS [DAY] Header -> Nav Link (inactive) [text]                 | ratio: 9.74:1 (min 4.5:1) | zinc-700 on day-header-bg
✓ PASS [NIGHT] Header -> Nav Link (inactive) [text]               | ratio: 13.04:1 (min 4.5:1) | zinc-300 on night-header-bg
✓ PASS [DAY] Header -> Sound Toggle Icon [icon]                   | ratio: 6.29:1 (min 3:1) | rose-700 on day-btn-white
✓ PASS [NIGHT] Header -> Sound Toggle Icon [icon]                 | ratio: 12.87:1 (min 3:1) | amber-300 on ink-btn-bg
✓ PASS [DAY] Pick Slim Bar -> List Dropdown Trigger [text]        | ratio: 17.72:1 (min 4.5:1) | zinc-900 on white
✓ PASS [NIGHT] Pick Slim Bar -> List Dropdown Trigger [text]      | ratio: 17.89:1 (min 4.5:1) | cream (#fffbeb) on ink-bar (#101222)
✓ PASS [DAY] Pick Slim Bar -> Manage Button [text]                | ratio: 14.89:1 (min 4.5:1) | zinc-800 on white
✓ PASS [NIGHT] Pick Slim Bar -> Manage Button [text]              | ratio: 16.52:1 (min 4.5:1) | cream (#fffbeb) on ink-btn (#181a2e)
✓ PASS [DAY] Pick Slim Bar -> Pool Badge [text]                   | ratio: 6.78:1 (min 4.5:1) | rose-900 on rose-200
✓ PASS [NIGHT] Pick Slim Bar -> Pool Badge [text]                 | ratio: 11.92:1 (min 4.5:1) | zinc-950 on amber-400
✓ PASS [DAY] Pick Slim Bar -> Drama Selector Label [text]         | ratio: 13.45:1 (min 4.5:1) | amber-950 on amber-100
✓ PASS [NIGHT] Pick Slim Bar -> Drama Selector Label [text]       | ratio: 14.50:1 (min 4.5:1) | amber-200 on ink-box (#131526)
✓ PASS [DAY] Pick Slim Bar -> Focus Mode Button [text]            | ratio: 14.89:1 (min 4.5:1) | zinc-800 on white
✓ PASS [NIGHT] Pick Slim Bar -> Focus Mode Button [text]          | ratio: 16.52:1 (min 4.5:1) | cream (#fffbeb) on ink-btn (#181a2e)
✓ PASS [DAY] History Edge Bar -> Count Pill [text]                | ratio: 6.29:1 (min 4.5:1) | white on rose-700
✓ PASS [NIGHT] History Edge Bar -> Count Pill [text]              | ratio: 11.92:1 (min 4.5:1) | zinc-950 on amber-400
✓ PASS [DAY] History Edge Bar -> Latest Pick Text [text]          | ratio: 17.72:1 (min 4.5:1) | zinc-900 on white
✓ PASS [NIGHT] History Edge Bar -> Latest Pick Text [text]        | ratio: 17.44:1 (min 4.5:1) | zinc-100 on ink-panel (#0d0e1b)
✓ PASS [DAY] History Panel -> Clear History Action [text]         | ratio: 6.47:1 (min 4.5:1) | red-700 on white
✓ PASS [NIGHT] History Panel -> Clear History Action [text]       | ratio: 10.14:1 (min 4.5:1) | rose-300 on ink-panel (#0d0e1b)
✓ PASS [DAY] Pool Drawer -> Drawer Title [text]                   | ratio: 17.72:1 (min 4.5:1) | zinc-900 on white
✓ PASS [NIGHT] Pool Drawer -> Drawer Title [text]                 | ratio: 17.53:1 (min 4.5:1) | zinc-100 on ink-drawer (#0c0d1c)
✓ PASS [DAY] Pool Drawer -> Item Row Label [text]                 | ratio: 14.27:1 (min 4.5:1) | zinc-800 on zinc-50
✓ PASS [NIGHT] Pool Drawer -> Item Row Label [text]               | ratio: 13.97:1 (min 4.5:1) | zinc-200 on ink-row (#151728)
✓ PASS [DAY] Pool Drawer -> Odds Percentage Pill [text]           | ratio: 6.78:1 (min 4.5:1) | emerald-800 on emerald-100
✓ PASS [NIGHT] Pool Drawer -> Odds Percentage Pill [text]         | ratio: 9.82:1 (min 4.5:1) | emerald-300 on ink-emerald (#062d1f)
✓ PASS [DAY] Result Modal -> Winner Nameplate [text]              | ratio: 17.87:1 (min 4.5:1) | zinc-950 on gold-glow (#fef3c7)
✓ PASS [NIGHT] Result Modal -> Winner Nameplate [text]            | ratio: 17.34:1 (min 4.5:1) | zinc-50 on night-glow (#1a1322)
✓ PASS [DAY] Result Modal -> Exclusion Button [text]              | ratio: 12.03:1 (min 4.5:1) | amber-950 on amber-200
✓ PASS [NIGHT] Result Modal -> Exclusion Button [text]            | ratio: 11.92:1 (min 4.5:1) | zinc-950 on amber-400
✓ PASS [DAY] Result Modal -> Dismiss Button [text]                | ratio: 4.70:1 (min 4.5:1) | white on rose-600
✓ PASS [NIGHT] Result Modal -> Dismiss Button [text]              | ratio: 6.29:1 (min 4.5:1) | white on rose-700
✓ PASS [DAY] Focus Mode -> Top Edge Handle Bar [icon]             | ratio: 4.69:1 (min 3:1) | amber-700 on day-edge-pill (#fff5f2)
✓ PASS [NIGHT] Focus Mode -> Top Edge Handle Bar [icon]           | ratio: 12.87:1 (min 3:1) | amber-300 on night-edge-pill (#101222)

Scan Summary: 38/38 passed.
=== ALL UI CHROME CLASSES SATISFY WCAG AA (>= 4.5 text, >= 3.0 icons) ===
```

---

## 4. Lint Output (`npm run lint`)
```
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```
(Exit code 0, 0 errors, 0 warnings)

---

## 5. Build Output (`npm run build`)
```
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 66ms
  Creating an optimized production build ...
✓ Compiled successfully in 3.4s
  Running TypeScript ...
  Finished TypeScript in 10.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 839ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /gallery/ui
├ ○ /lists
└ ○ /pick
○  (Static)  prerendered as static content
```

---

## 6. Git Diff Stat (`git diff --stat`)
```
 components/ThemeToggle.tsx | 12 +++++++-----
 components/ui/Button.tsx   |  2 +-
 2 files changed, 8 insertions(+), 6 deletions(-)
```

---

## 7. Line Counts (`wc -l`)
```
   82 components/ui/Button.tsx
   71 components/ThemeToggle.tsx
  137 scripts/verify/contrast-matrix.ts
  140 scripts/verify/contrast-scan.ts
  430 total
```
All files are strictly `< 250` lines.
