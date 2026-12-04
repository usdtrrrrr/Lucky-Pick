"use client";

import { Check, Copy, RotateCcw, Trash2, UserMinus } from "lucide-react";
import type { RefObject } from "react";
import { Button } from "@/components/ui/Button";

interface PickResultModalActionsProps {
  pickAgainBtnRef: RefObject<HTMLButtonElement | null>;
  isTeamSplitter: boolean;
  isRangePool: boolean;
  confirmDelete: boolean;
  hasSelectedIds: boolean;
  copied: boolean;
  onPickAgain: () => void;
  onRemoveAndPickAgain: () => void;
  onRequestDelete: () => void;
  onCopy: () => void;
  onDismiss: () => void;
}

export function PickResultModalActions({
  pickAgainBtnRef,
  isTeamSplitter,
  isRangePool,
  confirmDelete,
  hasSelectedIds,
  copied,
  onPickAgain,
  onRemoveAndPickAgain,
  onRequestDelete,
  onCopy,
  onDismiss,
}: PickResultModalActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <Button
        ref={pickAgainBtnRef}
        variant="primary"
        size="md"
        onClick={onPickAgain}
        icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
      >
        Pick Again
      </Button>

      {!isTeamSplitter ? (
        <Button
          variant="gold"
          size="md"
          onClick={onRemoveAndPickAgain}
          disabled={!hasSelectedIds}
          icon={<UserMinus className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Remove & Pick
        </Button>
      ) : null}

      {!isTeamSplitter && !isRangePool && !confirmDelete ? (
        <Button
          variant="danger"
          size="md"
          onClick={onRequestDelete}
          disabled={!hasSelectedIds}
          icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Delete
        </Button>
      ) : null}

      <Button
        variant="secondary"
        size="md"
        onClick={onCopy}
        icon={
          copied ? (
            <Check className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )
        }
      >
        {copied ? "Copied!" : "Copy"}
      </Button>

      <Button
        variant="ghost"
        size="md"
        onClick={onDismiss}
        className="ml-auto"
      >
        Close
      </Button>
    </div>
  );
}
