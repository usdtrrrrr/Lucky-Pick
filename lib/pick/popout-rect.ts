// lib/pick/popout-rect.ts — Pure clamped in-place popout rectangle solver keeping enlarged revealed tiles inside stage

export interface StageRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StageSize {
  width: number;
  height: number;
}

export interface PopoutRectOptions {
  scale?: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  padding?: number;
}

export interface PopoutRect extends StageRect {
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
  clampedToStage: boolean;
}

function clampVal(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

export function computeClampedPopoutRect(
  cellRect: StageRect,
  stageSize: StageSize,
  options: PopoutRectOptions = {}
): PopoutRect {
  const padding = Math.max(0, options.padding ?? 10);
  const safeStageW = Math.max(20, stageSize.width);
  const safeStageH = Math.max(20, stageSize.height);
  const safeCellW = Math.max(12, cellRect.width);
  const safeCellH = Math.max(12, cellRect.height);

  const availW = Math.max(safeCellW, safeStageW - padding * 2);
  const availH = Math.max(safeCellH, safeStageH - padding * 2);
  const maxW = Math.min(availW, options.maxWidth ?? availW);
  const maxH = Math.min(availH, options.maxHeight ?? availH);

  const scale = Math.max(1, options.scale ?? 1.85);
  const aspect = safeCellW / safeCellH;

  let width = Math.max(safeCellW * scale, options.minWidth ?? 128);
  let height = width / aspect;

  if (options.minHeight && height < options.minHeight) {
    height = options.minHeight;
    width = height * aspect;
  }

  if (width > maxW) {
    width = maxW;
    height = width / aspect;
  }
  if (height > maxH) {
    height = maxH;
    width = height * aspect;
  }

  // Guarantee popout never shrinks smaller than source cell unless stage itself is smaller.
  width = clampVal(width, Math.min(safeCellW, availW), availW);
  height = clampVal(height, Math.min(safeCellH, availH), availH);

  const cellCenterX = cellRect.x + safeCellW / 2;
  const cellCenterY = cellRect.y + safeCellH / 2;
  const rawX = cellCenterX - width / 2;
  const rawY = cellCenterY - height / 2;

  const minX = padding;
  const minY = padding;
  const maxX = Math.max(minX, safeStageW - padding - width);
  const maxY = Math.max(minY, safeStageH - padding - height);

  const x = clampVal(rawX, minX, maxX);
  const y = clampVal(rawY, minY, maxY);

  const popCenterX = x + width / 2;
  const popCenterY = y + height / 2;

  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
    width: Math.round(width * 100) / 100,
    height: Math.round(height * 100) / 100,
    offsetX: Math.round((popCenterX - cellCenterX) * 100) / 100,
    offsetY: Math.round((popCenterY - cellCenterY) * 100) / 100,
    scaleX: width / safeCellW,
    scaleY: height / safeCellH,
    clampedToStage: Math.abs(x - rawX) > 0.25 || Math.abs(y - rawY) > 0.25,
  };
}
