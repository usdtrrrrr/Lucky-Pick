import type { PoolItem } from "@/types";

export interface DieFaceSpec {
  faceIndex: number;
  faceName: string;
  item: PoolItem;
  baseRotateX: number;
  baseRotateY: number;
  faceTransform: string;
}

const DIE_FACE_GEOMETRY: ReadonlyArray<{
  faceName: string;
  baseRotateX: number;
  baseRotateY: number;
  faceTransform: string;
}> = [
  {
    faceName: "front",
    baseRotateX: 0,
    baseRotateY: 0,
    faceTransform: "rotateY(0deg) translateZ(68px)",
  },
  {
    faceName: "back",
    baseRotateX: 0,
    baseRotateY: 180,
    faceTransform: "rotateY(180deg) translateZ(68px)",
  },
  {
    faceName: "right",
    baseRotateX: 0,
    baseRotateY: -90,
    faceTransform: "rotateY(90deg) translateZ(68px)",
  },
  {
    faceName: "left",
    baseRotateX: 0,
    baseRotateY: 90,
    faceTransform: "rotateY(-90deg) translateZ(68px)",
  },
  {
    faceName: "top",
    baseRotateX: -90,
    baseRotateY: 0,
    faceTransform: "rotateX(90deg) translateZ(68px)",
  },
  {
    faceName: "bottom",
    baseRotateX: 90,
    baseRotateY: 0,
    faceTransform: "rotateX(-90deg) translateZ(68px)",
  },
];

export function buildCoinDiceFaces(items: PoolItem[]): DieFaceSpec[] {
  if (items.length === 2) {
    return [
      {
        faceIndex: 0,
        faceName: "heads",
        item: items[0],
        baseRotateX: 0,
        baseRotateY: 0,
        faceTransform: "rotateY(0deg) translateZ(4px)",
      },
      {
        faceIndex: 1,
        faceName: "tails",
        item: items[1],
        baseRotateX: 0,
        baseRotateY: 180,
        faceTransform: "rotateY(180deg) translateZ(4px)",
      },
    ];
  }

  return DIE_FACE_GEOMETRY.map((geom, faceIndex) => ({
    faceIndex,
    faceName: geom.faceName,
    item: items[faceIndex % items.length],
    baseRotateX: geom.baseRotateX,
    baseRotateY: geom.baseRotateY,
    faceTransform: geom.faceTransform,
  }));
}
