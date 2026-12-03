// modes/hot-potato/hot-potato-layout.ts — Pure concentric 1- or 2-ring seat layout for Hot Potato
export interface HotPotatoSeatPlacement {
  seatIndex: number;
  ringIndex: 0 | 1;
  x: number;
  y: number;
  radius: number;
  angleDeg: number;
}

export interface HotPotatoRingLayout {
  ringCount: 1 | 2;
  outerRadius: number;
  innerRadius: number;
  seatRadius: number;
  centerClearRadius: number;
  placements: HotPotatoSeatPlacement[];
}

export function computeHotPotatoRingLayout(
  seatCount: number,
  stageWidth: number,
  stageHeight: number
): HotPotatoRingLayout {
  const count = Math.max(2, seatCount);
  const safeW = Math.max(240, stageWidth);
  const safeH = Math.max(240, stageHeight);
  const cx = safeW / 2;
  const cy = safeH / 2;
  const halfMin = Math.min(safeW, safeH) / 2;
  const edgePad = 10;
  const maxExtent = Math.max(96, halfMin - edgePad);
  const minGap = count > 36 ? 3 : 4;
  const ringGap = count > 36 ? 5 : 6;
  const useTwoRings = count > 20;

  if (!useTwoRings) {
    const sinStep = Math.sin(Math.PI / count);
    const maxR = (maxExtent * sinStep - minGap / 2) / (1 + sinStep);
    const seatRadius = Math.max(7, Math.min(18, Math.floor(maxR * 10) / 10));
    const outerRadius = maxExtent - seatRadius;
    const placements: HotPotatoSeatPlacement[] = [];

    for (let i = 0; i < count; i++) {
      const angleDeg = -90 + (360 / count) * i;
      const rad = (angleDeg * Math.PI) / 180;
      placements.push({
        seatIndex: i,
        ringIndex: 0,
        x: cx + outerRadius * Math.cos(rad),
        y: cy + outerRadius * Math.sin(rad),
        radius: seatRadius,
        angleDeg,
      });
    }

    return {
      ringCount: 1,
      outerRadius,
      innerRadius: outerRadius,
      seatRadius,
      centerClearRadius: Math.max(0, outerRadius - seatRadius),
      placements,
    };
  }

  const outerCount = Math.ceil(count * 0.58);
  const innerCount = count - outerCount;
  const sinOuter = Math.sin(Math.PI / outerCount);
  const sinInner = Math.sin(Math.PI / Math.max(2, innerCount));

  const rOuterBound = (maxExtent * sinOuter - minGap / 2) / (1 + sinOuter);
  const rInnerBound =
    ((maxExtent - ringGap) * sinInner - minGap / 2) / (1 + 3 * sinInner);
  const rHubBound = (maxExtent - ringGap - Math.min(72, halfMin * 0.42)) / 4;
  const seatRadius = Math.max(
    6,
    Math.min(14, Math.floor(Math.min(rOuterBound, rInnerBound, rHubBound) * 10) / 10)
  );
  const outerRadius = maxExtent - seatRadius;
  const innerRadius = outerRadius - (seatRadius * 2 + ringGap);

  const placements: HotPotatoSeatPlacement[] = [];
  for (let i = 0; i < outerCount; i++) {
    const angleDeg = -90 + (360 / outerCount) * i;
    const rad = (angleDeg * Math.PI) / 180;
    placements.push({
      seatIndex: i,
      ringIndex: 0,
      x: cx + outerRadius * Math.cos(rad),
      y: cy + outerRadius * Math.sin(rad),
      radius: seatRadius,
      angleDeg,
    });
  }
  const innerOffsetDeg = 180 / Math.max(1, innerCount);
  for (let j = 0; j < innerCount; j++) {
    const angleDeg = -90 + innerOffsetDeg + (360 / innerCount) * j;
    const rad = (angleDeg * Math.PI) / 180;
    placements.push({
      seatIndex: outerCount + j,
      ringIndex: 1,
      x: cx + innerRadius * Math.cos(rad),
      y: cy + innerRadius * Math.sin(rad),
      radius: seatRadius,
      angleDeg,
    });
  }

  return {
    ringCount: 2,
    outerRadius,
    innerRadius,
    seatRadius,
    centerClearRadius: Math.max(0, innerRadius - seatRadius),
    placements,
  };
}
