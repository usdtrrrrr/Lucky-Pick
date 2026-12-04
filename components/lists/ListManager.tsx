// components/lists/ListManager.tsx — Arcade Roster Board with marquee headings, ink panels, and chunky buttons
"use client";

import { AlertCircle, Plus } from "lucide-react";
import { MotionConfig } from "motion/react";
import { type FormEvent, useMemo, useState } from "react";
import { Button, Chip, MarqueePlate } from "@/components/ui";
import { usePools } from "@/hooks";
import { ListDetailPanel } from "./ListDetailPanel";
import { ListSidebar } from "./ListSidebar";

export function ListManager() {
  const {
    pools,
    isLoading,
    error,
    createPool,
    createRangePool,
    updateRangePool,
    renamePool,
    deletePool,
    addItem,
    addItemsBulk,
    updateItem,
    removeItem,
  } = usePools();

  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null);
  const [quickListName, setQuickListName] = useState("");

  const activePool = useMemo(() => {
    if (pools.length === 0) {
      return null;
    }
    if (selectedPoolId) {
      const match = pools.find((pool) => pool.id === selectedPoolId);
      if (match) {
        return match;
      }
    }
    return pools[0];
  }, [pools, selectedPoolId]);

  const totalItemsCount = useMemo(
    () => pools.reduce((sum, pool) => sum + pool.items.length, 0),
    [pools]
  );

  async function handleQuickCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quickListName.trim()) {
      return;
    }
    const created = await createPool(quickListName);
    if (created) {
      setQuickListName("");
      setSelectedPoolId(created.id);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col gap-6">
        {/* Roster Board Marquee Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b-2 border-rose-800/40 pb-4 dark:border-rose-950">
          <div className="space-y-1.5">
            <MarqueePlate
              title="ROSTER BOARD"
              subtitle="POOLS & WEIGHTS"
              size="sm"
              bulbCount={6}
            />
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
              Quản Lý Danh Sách Bốc Thăm
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Thiết lập danh sách lựa chọn và điều chỉnh trọng số trúng giải.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Chip variant="gold" size="md">
              {pools.length} ROSTERS
            </Chip>
            <Chip variant="ticket" size="md">
              {totalItemsCount} ITEMS
            </Chip>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border-2 border-rose-800 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800 shadow-xs dark:bg-rose-950/40 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid min-h-[480px] overflow-hidden rounded-2xl border-4 border-rose-800 bg-[#fffdfa] lg:grid-cols-[290px_minmax(0,1fr)] dark:border-rose-950 dark:bg-[#0c0d1c]">
            <div className="space-y-3 border-b border-rose-200 p-4 lg:border-b-0 lg:border-r lg:border-amber-500/30 dark:border-zinc-800">
              <div className="h-8 w-full animate-pulse rounded-xl bg-zinc-200/70 dark:bg-zinc-800" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
            </div>
            <div className="space-y-4 p-5">
              <div className="h-7 w-48 animate-pulse rounded-xl bg-zinc-200/70 dark:bg-zinc-800" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
            </div>
          </div>
        ) : (
          <div className="grid min-h-[520px] overflow-hidden rounded-2xl border-4 border-rose-800 bg-[#fffdfa] shadow-2xl lg:grid-cols-[290px_minmax(0,1fr)] dark:border-rose-950 dark:bg-[#0c0d1c]">
            <ListSidebar
              pools={pools}
              selectedPoolId={activePool?.id ?? null}
              onSelect={setSelectedPoolId}
              onCreate={createPool}
              onCreateRange={createRangePool}
              onRename={(id, name) => renamePool(id, name)}
              onDelete={deletePool}
            />

            {activePool ? (
              <ListDetailPanel
                key={activePool.id}
                pool={activePool}
                onRenamePool={renamePool}
                onDeletePool={deletePool}
                onUpdateRange={(id, range) => updateRangePool(id, range)}
                onAddItem={addItem}
                onAddItemsBulk={addItemsBulk}
                onUpdateItem={updateItem}
                onRemoveItem={removeItem}
              />
            ) : (
              /* Playful Arcade Empty State */
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-500 bg-amber-400/20 text-amber-400 shadow-md">
                  <span className="font-pixel text-2xl font-bold">★ 00</span>
                </div>
                <div>
                  <span className="font-pixel text-xs tracking-widest text-amber-500 dark:text-amber-400 uppercase">
                    READY PLAYER ONE
                  </span>
                  <h2 className="font-display text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                    Tạo Danh Sách Đầu Tiên Của Bạn
                  </h2>
                  <p className="mt-1 max-w-sm text-xs text-zinc-600 dark:text-zinc-400">
                    Bắt đầu với một nhóm ứng viên hoặc học sinh để đưa vào máy bốc thăm arcade.
                  </p>
                </div>
                <form
                  onSubmit={handleQuickCreate}
                  className="flex w-full max-w-sm items-center gap-2"
                >
                  <input
                    type="text"
                    value={quickListName}
                    onChange={(event) => setQuickListName(event.target.value)}
                    placeholder="Ví dụ: Danh sách Lớp 10A1"
                    aria-label="First list name"
                    required
                    className="h-10 min-w-0 flex-1 rounded-xl border-2 border-zinc-300 bg-white px-3.5 text-xs font-semibold text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={!quickListName.trim()}
                    icon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  >
                    Tạo
                  </Button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
