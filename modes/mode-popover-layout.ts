// modes/mode-popover-layout.ts — Viewport-clamped positioning geometry for ModePickerPopover
export interface PopoverCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

const POPOVER_GAP_PX = 8;
const VIEWPORT_MARGIN_PX = 12;
const IDEAL_POPOVER_WIDTH_PX = 640;

export function computePopoverCoords(triggerRect: DOMRect): PopoverCoords {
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
