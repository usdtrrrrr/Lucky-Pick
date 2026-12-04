"use client";

import { AppShell } from "@/components";
import { Button, Chip, MarqueePlate, Panel } from "@/components/ui";
import { Sparkles, Trophy, Zap, Ticket, Coins } from "lucide-react";

export default function ArcadeUiGalleryPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8">
        {/* Gallery Header */}
        <div className="flex flex-col items-center justify-center text-center space-y-3">
          <MarqueePlate
            title="ARCADE UI SYSTEM"
            subtitle="PRIMITIVES & TOKENS"
            size="lg"
            bulbCount={10}
          />
          <h1 className="font-display text-3xl font-extrabold text-zinc-900 dark:text-amber-300">
            Hệ Thống Giao Diện Trò Chơi Điện Tử
          </h1>
          <p className="max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
            Font tròn hiển thị tiếng Việt cho tiêu đề & nhãn, font pixel cổ điển
            cho biển hiệu Arcade. Đầy đủ chuẩn tương phản WCAG AA (≥ 4.5:1).
          </p>
        </div>

        {/* Section 1: Typography */}
        <Panel variant="card" className="p-6 space-y-6">
          <div className="border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <h2 className="font-display text-xl font-bold text-rose-700 dark:text-rose-400">
              01. Kiểu Chữ (Typography Pairing)
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/40 dark:bg-rose-950/20">
              <span className="font-mono text-xs uppercase font-bold text-rose-600 dark:text-rose-400">
                Display Font (Tiếng Việt) — Baloo 2
              </span>
              <p className="font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
                Chúc Mừng Bạn Trúng Thưởng!
              </p>
              <p className="font-display text-base text-zinc-700 dark:text-zinc-300">
                Danh sách: Lớp 10A1 (50 học sinh) · Vòng quay may mắn · Hộp quà
                bí ẩn
              </p>
            </div>
            <div className="space-y-3 rounded-xl border border-amber-300 bg-zinc-950 p-4 text-amber-300">
              <span className="font-mono text-xs uppercase font-bold text-amber-400">
                Pixel / Mono Font (English Marquee) — VT323
              </span>
              <p className="font-pixel text-3xl font-normal tracking-widest text-amber-300">
                LUCKY CLAW · INSERT COIN · BONUS ROUND
              </p>
              <p className="font-mono text-xs text-amber-400/80">
                HIGH SCORE: 99,990 · TICKETS: 777 · READY PLAYER ONE
              </p>
            </div>
          </div>
        </Panel>

        {/* Section 2: Buttons */}
        <Panel variant="card" className="p-6 space-y-6">
          <div className="border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <h2 className="font-display text-xl font-bold text-rose-700 dark:text-rose-400">
              02. Nút Bấm Arcade (Chunky Glossy Buttons)
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Hiệu ứng bóng đổ 3D gập xuống khi bấm (press-down), viền vàng khi
              focus, tôn trọng reduced motion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary" size="arcade-giant" icon={<Zap className="h-5 w-5" />}>
              BẮT ĐẦU QUAY
            </Button>
            <Button variant="primary" size="lg" icon={<Trophy className="h-4 w-4" />}>
              Nhận Thưởng
            </Button>
            <Button variant="gold" size="lg" icon={<Coins className="h-4 w-4" />}>
              Nạp Xu (Insert Coin)
            </Button>
            <Button variant="secondary" size="md">
              Cài Đặt
            </Button>
            <Button variant="ghost" size="md">
              Bỏ Qua
            </Button>
            <Button variant="danger" size="sm">
              Xóa Lịch Sử
            </Button>
            <Button variant="primary" size="md" disabled>
              Vô Hiệu Hóa
            </Button>
          </div>
        </Panel>

        {/* Section 3: Chips & Badges */}
        <Panel variant="card" className="p-6 space-y-6">
          <div className="border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <h2 className="font-display text-xl font-bold text-rose-700 dark:text-rose-400">
              03. Huy Hiệu & Thẻ Vé (Arcade Chips)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Chip variant="gold" size="md" icon={<Sparkles className="h-3.5 w-3.5" />}>
              VIP TICKET #001
            </Chip>
            <Chip variant="ticket" size="md" icon={<Ticket className="h-3.5 w-3.5" />}>
              Vé Thưởng: 50 MỤC
            </Chip>
            <Chip variant="crimson" size="md">
              GIẢI ĐẶC BIỆT
            </Chip>
            <Chip variant="ink" size="md">
              POOL: 24/50
            </Chip>
            <Chip variant="default" size="sm">
              Mặc định
            </Chip>
          </div>
        </Panel>

        {/* Section 4: Marquee Plates & Panels */}
        <div className="grid gap-6 md:grid-cols-2">
          <Panel variant="cabinet" rivets className="p-6 space-y-4">
            <MarqueePlate title="CABINET FRAME" size="md" bulbCount={6} />
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Khung tủ máy Arcade với đinh tán góc (metallic rivets), viền đỏ
              crimson đặc trưng của Claw Machine.
            </p>
          </Panel>

          <Panel variant="ink" goldTrim rivets className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-xl tracking-widest text-amber-300">
                CONTROL DECK
              </span>
              <Chip variant="gold" size="sm">ONLINE</Chip>
            </div>
            <p className="text-sm text-zinc-300">
              Bảng điều khiển ink deck tối màu với đường viền vàng ánh kim (gold
              trim), tối ưu cho chế độ ban đêm.
            </p>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
