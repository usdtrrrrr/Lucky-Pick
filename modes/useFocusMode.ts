// modes/useFocusMode.ts — Hook managing Focus mode state and keyboard shortcuts (F, Esc, Space/Enter)
"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  readFocusModeSnapshot,
  setFocusMode,
  subscribeFocusMode,
  toggleFocusMode,
} from "@/lib/pick/focus-session";

interface UseFocusModeOptions {
  onTriggerPrimaryAction?: () => void;
  disabled?: boolean;
  isRunActive?: boolean;
}

export interface UseFocusModeResult {
  isFocusMode: boolean;
  toggleFocus: () => void;
  enterFocus: () => void;
  exitFocus: () => void;
}

export function useFocusMode({
  onTriggerPrimaryAction,
  disabled = false,
  isRunActive = false,
}: UseFocusModeOptions = {}): UseFocusModeResult {
  const isFocusMode = useSyncExternalStore(
    subscribeFocusMode,
    readFocusModeSnapshot,
    () => false
  );

  const enterFocus = useCallback(() => setFocusMode(true), []);
  const exitFocus = useCallback(() => setFocusMode(false), []);
  const toggleFocus = useCallback(() => toggleFocusMode(), []);

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore when typing in editable fields
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (isEditable) return;

      // F key toggles Focus mode
      if (
        (event.key === "f" || event.key === "F") &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        toggleFocus();
        return;
      }

      // Esc exits Focus mode
      if (event.key === "Escape" && isFocusMode) {
        // Only exit focus mode if not inside an open dialog/drawer
        const hasOpenDialog = document.querySelector('[role="dialog"]');
        if (!hasOpenDialog) {
          event.preventDefault();
          exitFocus();
          return;
        }
      }

      // Space or Enter triggers primary action in Focus mode when idle
      if (
        isFocusMode &&
        !isRunActive &&
        (event.key === " " || event.key === "Enter") &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        // If focused element is already a button or link, let native event handle it
        if (target && (target.tagName === "BUTTON" || target.tagName === "A")) {
          return;
        }
        event.preventDefault();
        onTriggerPrimaryAction?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, exitFocus, isFocusMode, isRunActive, onTriggerPrimaryAction, toggleFocus]);

  return {
    isFocusMode,
    toggleFocus,
    enterFocus,
    exitFocus,
  };
}
