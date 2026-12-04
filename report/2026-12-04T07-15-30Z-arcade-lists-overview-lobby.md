# Arcade Lists & Overview Lobby Verification Report

**Timestamp:** 2026-12-04T07:15:30Z
**Target:** Restyle /lists and Overview page with the Arcade theme: roster board with marquee headings, chunky buttons, ink panels for list sidebar and item table, ticket-style range-list badge, playful empty states, and Overview as an arcade lobby with 12 game cabinet tiles linking to /pick?mode=<modeId>. All list management behavior preserved.

## 1. Literal Lint Output
`npm run lint`

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## 2. Literal Build Output
`npm run build`

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 57ms
  Creating an optimized production build ...
✓ Compiled successfully in 8.4s
  Running TypeScript ...
  Finished TypeScript in 6.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 614ms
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

## 3. File Line Counts
`wc -l` on modified files:

```text
  193 modes/usePickWorkspaceState.ts
   57 modes/index.ts
  149 app/page.tsx
  183 components/lists/ListManager.tsx
  190 components/lists/ListSidebar.tsx
  154 components/lists/ListSidebarItem.tsx
  201 components/lists/ListHeader.tsx
 1127 total
```
All files are strictly under the 250-line limit defined by RULES.md.

## 4. Full Contents of the Overview Page (`app/page.tsx`)

```tsx
"use client";

import { ArrowRight, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components";
import { Button, Chip, MarqueePlate } from "@/components/ui";
import { listEnabledModes, ModeIcon } from "@/modes";

export default function ArcadeLobbyPage() {
  const modes = listEnabledModes();

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-10 py-4 sm:py-6">
        {/* Lobby Hero Header */}
        <div className="flex flex-col items-center justify-between gap-6 border-b-2 border-rose-800/60 pb-8 text-center sm:flex-row sm:text-left dark:border-rose-950">
          <div className="space-y-3">
            <MarqueePlate
              title="LUCKY PICK ARCADE"
              subtitle="CABINET LOBBY"
              size="md"
              bulbCount={8}
            />
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
              Chọn Tủ Máy Bốc Thăm May Mắn
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Bước vào sảnh trò chơi arcade: 12 máy bốc thăm có trọng số độc
              đáo từ vòng quay, máy gắp thú, đến đua vịt và thả bóng plinko.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link href="/pick">
              <Button
                variant="primary"
                size="lg"
                icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Vào Chơi Ngay
              </Button>
            </Link>
            <Link href="/lists">
              <Button
                variant="secondary"
                size="lg"
                icon={<Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />}
              >
                Quản Lý Danh Sách
              </Button>
            </Link>
          </div>
        </div>

        {/* 12 Arcade Game Cabinet Tiles Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-pixel text-sm tracking-widest text-rose-700 dark:text-amber-400 uppercase">
                ★ 12 GAME CABINETS ONLINE ★
              </span>
            </div>
            <Chip variant="gold" size="sm">
              READY PLAYER ONE
            </Chip>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {modes.map((mode) => (
              <Link
                key={mode.id}
                href={`/pick?mode=${mode.id}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border-4 border-rose-800/80 bg-[#fffdfa] shadow-md transition-all duration-150 hover:-translate-y-1 hover:border-amber-500 hover:shadow-xl dark:border-rose-950 dark:bg-[#0d0f22] dark:hover:border-amber-400"
              >
                {/* Cabinet Marquee Top */}
                <div className="flex items-center justify-between border-b-2 border-rose-800 bg-gradient-to-r from-rose-700 via-amber-500 to-rose-700 px-3 py-1.5 dark:border-rose-950">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="lp-bulb h-1.5 w-1.5 rounded-full bg-amber-200" />
                    <span style={{ animationDelay: "0.2s" }} className="lp-bulb h-1.5 w-1.5 rounded-full bg-amber-200" />
                  </div>
                  <span className="font-pixel text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                    CABINET #{mode.id.slice(0, 4)}
                  </span>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span style={{ animationDelay: "0.4s" }} className="lp-bulb h-1.5 w-1.5 rounded-full bg-amber-200" />
                  </div>
                </div>

                {/* Cabinet Glass Interior & Description */}
                <div className="flex flex-1 flex-col p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-rose-700 bg-gradient-to-b from-rose-500 to-rose-700 text-white shadow-xs group-hover:scale-105 transition-transform dark:border-rose-900">
                      <ModeIcon modeId={mode.id} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                        {mode.name}
                      </h2>
                      <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400">
                        Min {mode.minItems} items
                      </span>
                    </div>
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {mode.description}
                  </p>
                </div>

                {/* Coin Slot Footer Bar */}
                <div className="flex items-center justify-between border-t border-rose-200/80 bg-rose-50/60 px-4 py-2.5 transition-colors group-hover:bg-amber-100/60 dark:border-zinc-800 dark:bg-zinc-950/70 dark:group-hover:bg-[#1a1735]">
                  <span className="font-pixel text-[11px] tracking-wider text-rose-800 dark:text-amber-400">
                    INSERT COIN
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 group-hover:text-amber-600 dark:text-amber-300">
                    <span>PLAY</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Links Footer Card */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-50/80 via-white to-amber-50/80 p-6 shadow-sm sm:flex-row dark:border-amber-400/30 dark:from-[#111326] dark:via-[#0c0d1c] dark:to-[#111326]">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                Tự Tạo Roster Danh Sách Bốc Thăm Của Riêng Bạn
              </h3>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Nhập danh sách học sinh, thành viên nhóm, hoặc dải số tự động. Mọi
              thay đổi được lưu trữ ngay trong phiên làm việc.
            </p>
          </div>
          <Link href="/lists" className="shrink-0">
            <Button variant="gold" size="md">
              Mở Roster Board
            </Button>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
```
