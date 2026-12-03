// modes/ModePickerPopover.tsx — Mode selector button and positioned popover grid with icons and descriptions
"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ModeId, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { ModeIcon } from "./ModeIcon";

interface ModePickerPopoverProps {
  enabledModes: ModeModule[];
  activeMode: ModeModule | null;
  activePool: Pool | null;
  onSelectMode: (modeId: ModeId) => void;
}

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

const POPOVER_GAP_PX = 8;
const VIEWPORT_MARGIN_PX = 12;
const IDEAL_POPOVER_WIDTH_PX = 640;

function computePopoverCoords(triggerRect: DOMRect): PopoverCoords {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.min(
    IDEAL_POPOVER_WIDTH_PX,
    Math.max(260, viewportWidth - VIEWPORT_MARGIN_PX * 2)
  );

  let left = triggerRect.left;
  if (left + width > viewportWidth - VIEWPORT_MARGIN_PX) {
    left = viewportWidth - VIEWPORT_MARGIN_PX - width;
  }
  if (left < VIEWPORT_MARGIN_PX) {
    left = VIEWPORT_MARGIN_PX;
  }

  const spaceBelow =
    viewportHeight - triggerRect.bottom - POPOVER_GAP_PX - VIEWPORT_MARGIN_PX;
  const top = Math.min(
    triggerRect.bottom + POPOVER_GAP_PX,
    Math.max(VIEWPORT_MARGIN_PX, viewportHeight - 240)
  );
  const maxHeight = Math.max(180, Math.min(480, spaceBelow));

  return { top, left, width, maxHeight };
}

export function ModePickerPopover({
  enabledModes,
  activeMode,
  activePool,
  onSelectMode,
}: ModePickerPopoverProps) {
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const updateCoords = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    setCoords(computePopoverCoords(trigger.getBoundingClientRect()));
  }, []);

  const openPopover = () => {
    const trigger = triggerRef.current;
    if (trigger) {
      setCoords(computePopoverCoords(trigger.getBoundingClientRect()));
    }
    setIsOpen(true);
  };

  const closePopover = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        !target ||
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      closePopover(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePopover(true);
      }
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updateCoords);
    window.addEventListener("scroll", updateCoords, true);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updateCoords);
      window.removeEventListener("scroll", updateCoords, true);
    };
  }, [closePopover, isOpen, updateCoords]);

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={() => (isOpen ? closePopover(false) : openPopover())}
        className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:focus-visible:outline-emerald-400 ${
          isOpen
            ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200"
            : "border-zinc-300 bg-white text-zinc-900 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600"
        }`}
      >
        <ModeIcon
          modeId={activeMode?.id}
          className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
        />
        <span className="text-zinc-500 dark:text-zinc-400">Mode:</span>
        <span className="max-w-[140px] truncate font-semibold">
          {activeMode?.name ?? "Choose"}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform duration-150 dark:text-zinc-400 ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && coords ? (
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          aria-label="Select pick mode"
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            maxHeight: `${coords.maxHeight}px`,
          }}
          className="fixed z-40 flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 px-3.5 py-2 dark:border-zinc-800">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Pick Mode
            </span>
            <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
              {enabledModes.length} modes
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1.5 overflow-y-auto p-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {enabledModes.map((mode) => {
              const isSelected = mode.id === activeMode?.id;
              const needsMoreItems =
                activePool !== null && activePool.items.length < mode.minItems;

              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onSelectMode(mode.id);
                    closePopover(true);
                  }}
                  className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:focus-visible:outline-emerald-400 ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/80 dark:border-emerald-400 dark:bg-emerald-950/50"
                      : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/70 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/70"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                      isSelected
                        ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950"
                        : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    <ModeIcon modeId={mode.id} className="h-3.5 w-3.5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                        {mode.name}
                      </span>
                      {isSelected ? (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : needsMoreItems ? (
                        <span className="shrink-0 font-mono text-[10px] tabular-nums text-amber-700 dark:text-amber-400">
                          Min {mode.minItems}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
                      {mode.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
