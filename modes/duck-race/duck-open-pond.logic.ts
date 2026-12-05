// modes/duck-race/duck-open-pond.logic.ts — Pure open-pond camera projection, duck sizing, buoy markers, and greedy non-overlapping name-tag placement
import { clampUnit } from "./duck-race.logic";

export const OPEN_POND_WORLD_SPAN = 2.05;
export const COURSE_PAD_START = 0.06;
export const COURSE_PAD_END = 0.06;
export const COURSE_SPAN = 1 - COURSE_PAD_START - COURSE_PAD_END;

export interface DuckSize {
  width: number;
  height: number;
}

export interface CameraWindow {
  camStart: number;
  camEnd: number;
  viewSpan: number;
}

export interface PositionedDuckInput {
  id: string;
  label: string;
  laneNumber: number;
  progress: number;
  xPx: number;
  yPx: number;
  isLeader: boolean;
  isWinner: boolean;
}

export interface PlacedNameTag {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isLeader: boolean;
  isWinner: boolean;
}

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function computeOpenPondDuckSize(count: number): DuckSize {
  if (count <= 8) return { width: 76, height: 58 };
  if (count <= 20) return { width: 62, height: 48 };
  if (count <= 40) return { width: 52, height: 40 };
  return { width: 44, height: 34 };
}

export function progressToCourseFrac(progress: number): number {
  return COURSE_PAD_START + clampUnit(progress, 0, 1) * COURSE_SPAN;
}

export function computeOpenPondCameraWindow(
  leaderProgress: number,
  reducedMotion: boolean,
  prevCamStart?: number
): CameraWindow {
  if (reducedMotion) {
    return { camStart: 0, camEnd: 1, viewSpan: 1 };
  }

  const viewSpan = 1 / OPEN_POND_WORLD_SPAN;
  const leaderCourse = progressToCourseFrac(leaderProgress);
  const targetStart = clampUnit(leaderCourse - viewSpan * 0.68, 0, 1 - viewSpan);
  const smoothed =
    typeof prevCamStart === "number"
      ? prevCamStart + (targetStart - prevCamStart) * 0.16
      : targetStart;
  const camStart = clampUnit(smoothed, 0, 1 - viewSpan);
  return { camStart, camEnd: camStart + viewSpan, viewSpan };
}

export function projectDuckToViewport(
  progress: number,
  yFrac: number,
  camera: CameraWindow,
  viewportWidth: number,
  viewportHeight: number,
  duckSize: DuckSize
): { xPx: number; yPx: number; isVisible: boolean } {
  const courseX = progressToCourseFrac(progress);
  const viewXFrac = (courseX - camera.camStart) / camera.viewSpan;
  const xPx = viewXFrac * viewportWidth;

  const topMargin = Math.max(28, duckSize.height * 0.6 + 18);
  const bottomMargin = Math.max(22, duckSize.height * 0.45 + 10);
  const usableHeight = Math.max(40, viewportHeight - topMargin - bottomMargin);
  const clampedY = clampUnit(yFrac, 0.05, 0.95);
  const yPx = topMargin + ((clampedY - 0.05) / 0.9) * usableHeight;

  const isVisible = viewXFrac >= -0.08 && viewXFrac <= 1.08;
  return { xPx, yPx, isVisible };
}

function rectsOverlap(a: Rect, b: Rect, pad = 3): boolean {
  return !(
    a.right + pad < b.left ||
    a.left - pad > b.right ||
    a.bottom + pad < b.top ||
    a.top - pad > b.bottom
  );
}

export function placeNonOverlappingNameTags(
  ducks: PositionedDuckInput[],
  viewportWidth: number,
  viewportHeight: number,
  duckSize: DuckSize
): PlacedNameTag[] {
  const sorted = [...ducks].sort((a, b) => {
    if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1;
    if (a.isLeader !== b.isLeader) return a.isLeader ? -1 : 1;
    return b.progress - a.progress;
  });

  const occupied: Rect[] = [];
  const placed: PlacedNameTag[] = [];
  const maxTags = Math.min(sorted.length, 24);
  const halfDuckW = duckSize.width * 0.5;
  const halfDuckH = duckSize.height * 0.5;

  for (let i = 0; i < sorted.length; i += 1) {
    const duck = sorted[i];
    const mustPlace = duck.isWinner || duck.isLeader;
    if (!mustPlace && placed.length >= maxTags) continue;
    if (duck.xPx < -20 || duck.xPx > viewportWidth + 20) continue;

    const cleanLabel =
      duck.label.length > 14 ? `${duck.label.slice(0, 13)}…` : duck.label;
    const tagW = Math.min(118, Math.max(48, cleanLabel.length * 6.8 + 20));
    const tagH = 19;

    const candidates: Array<{ cx: number; cy: number }> = [
      { cx: duck.xPx, cy: duck.yPx - halfDuckH - tagH * 0.5 - 3 },
      { cx: duck.xPx, cy: duck.yPx + halfDuckH + tagH * 0.5 + 3 },
      { cx: duck.xPx - halfDuckW - tagW * 0.5 - 4, cy: duck.yPx - 4 },
      { cx: duck.xPx + halfDuckW + tagW * 0.5 + 4, cy: duck.yPx - 4 },
    ];

    let chosenRect: Rect | null = null;
    for (const cand of candidates) {
      const clampedX = Math.min(
        Math.max(cand.cx, tagW * 0.5 + 6),
        viewportWidth - tagW * 0.5 - 6
      );
      const clampedY = Math.min(
        Math.max(cand.cy, tagH * 0.5 + 18),
        viewportHeight - tagH * 0.5 - 8
      );
      const rect: Rect = {
        left: clampedX - tagW * 0.5,
        top: clampedY - tagH * 0.5,
        right: clampedX + tagW * 0.5,
        bottom: clampedY + tagH * 0.5,
      };
      const hasCollision = occupied.some((occ) => rectsOverlap(rect, occ));
      if (!hasCollision) {
        chosenRect = rect;
        break;
      }
    }

    if (!chosenRect && mustPlace) {
      const cx = Math.min(
        Math.max(duck.xPx, tagW * 0.5 + 6),
        viewportWidth - tagW * 0.5 - 6
      );
      const cy = Math.max(duck.yPx - halfDuckH - tagH * 0.5 - 3, tagH * 0.5 + 18);
      chosenRect = {
        left: cx - tagW * 0.5,
        top: cy - tagH * 0.5,
        right: cx + tagW * 0.5,
        bottom: cy + tagH * 0.5,
      };
    }

    if (chosenRect) {
      occupied.push(chosenRect);
      placed.push({
        id: duck.id,
        label: cleanLabel,
        x: (chosenRect.left + chosenRect.right) * 0.5,
        y: (chosenRect.top + chosenRect.bottom) * 0.5,
        width: tagW,
        height: tagH,
        isLeader: duck.isLeader,
        isWinner: duck.isWinner,
      });
    }
  }

  return placed;
}
