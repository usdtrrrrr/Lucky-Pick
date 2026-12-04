// components/pick/TopBarActionPortal.tsx — Shared portal context for rendering active mode actions inside the slim /pick bar
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export interface TopBarActionPortalContextValue {
  container: HTMLElement | null;
  registerPrimaryAction: (handler: (() => void) | null) => void;
}

export const TopBarActionPortalContext = createContext<
  TopBarActionPortalContextValue | undefined
>(undefined);

interface ModeTopBarControlsProps {
  onPrimaryAction?: () => void;
  primaryDisabled?: boolean;
  children: ReactNode;
}

export function ModeTopBarControls({
  onPrimaryAction,
  primaryDisabled = false,
  children,
}: ModeTopBarControlsProps) {
  const portalContext = useContext(TopBarActionPortalContext);
  const actionRef = useRef(onPrimaryAction);
  const disabledRef = useRef(primaryDisabled);

  useEffect(() => {
    actionRef.current = onPrimaryAction;
    disabledRef.current = primaryDisabled;
  }, [onPrimaryAction, primaryDisabled]);

  const registerPrimaryAction = portalContext?.registerPrimaryAction;

  useEffect(() => {
    if (!registerPrimaryAction) return;
    registerPrimaryAction(() => {
      if (!disabledRef.current) {
        actionRef.current?.();
      }
    });
    return () => {
      registerPrimaryAction(null);
    };
  }, [registerPrimaryAction]);

  if (portalContext !== undefined) {
    if (!portalContext.container) {
      return null;
    }
    return createPortal(
      <div className="flex flex-wrap items-center gap-2 shrink-0">{children}</div>,
      portalContext.container
    );
  }

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
      {children}
    </div>
  );
}
