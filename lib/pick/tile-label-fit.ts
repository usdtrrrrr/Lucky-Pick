// lib/pick/tile-label-fit.ts — Pure Vietnamese-safe label fitting for compact/dense pick tiles and popouts

export interface FitLabelToTileOptions {
  minFontPx?: number;
  maxFontPx?: number;
  paddingXRatio?: number;
  paddingYRatio?: number;
  minPaddingX?: number;
  minPaddingY?: number;
  reserveTopPx?: number;
  reserveBottomPx?: number;
}

export interface FittedTileLabel {
  lines: string[];
  fontSizePx: number;
  lineHeight: number;
  lineHeightPx: number;
  paddingX: number;
  paddingY: number;
  contentWidth: number;
  contentHeight: number;
  textBlockHeight: number;
  truncated: boolean;
}

const UPPER_WIDE_REGEX = /[A-ZĂÂĐÊÔƠƯÁÀẢÃẠẮẰẲẴẶẤẦẨẪẬÉÈẺẼẸẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌỐỒỔỖỘỚỜỞỠỢÚÙỦŨỤỨỪỬỮỰÝỲỶỸỴMW]/;

function estimateWordWidth(word: string, fontSizePx: number): number {
  let width = 0;
  for (const ch of word) {
    if (UPPER_WIDE_REGEX.test(ch)) width += fontSizePx * 0.65;
    else if (/[ilI1.,'’\-|]/.test(ch)) width += fontSizePx * 0.34;
    else width += fontSizePx * 0.56;
  }
  return width;
}

function truncateToWidth(text: string, maxWidthPx: number, fontSizePx: number): string {
  const ellipsisW = fontSizePx * 0.8;
  const targetW = Math.max(0, maxWidthPx - ellipsisW);
  let out = "";
  let w = 0;
  for (const ch of text) {
    const cw = estimateWordWidth(ch, fontSizePx);
    if (out.length > 0 && w + cw > targetW) break;
    out += ch;
    w += cw;
  }
  return `${out.trimEnd() || text.slice(0, 1)}…`;
}

function wrapLabelAtFont(
  words: string[],
  maxWidthPx: number,
  maxLines: number,
  fontSizePx: number
): { lines: string[]; truncated: boolean } {
  const spaceW = fontSizePx * 0.28;
  const lines: string[] = [];
  let current = "";
  let currentW = 0;
  let truncated = false;

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const wordW = estimateWordWidth(word, fontSizePx);

    if (current.length === 0) {
      if (wordW <= maxWidthPx) {
        current = word;
        currentW = wordW;
      } else {
        lines.push(truncateToWidth(word, maxWidthPx, fontSizePx));
        truncated = true;
        if (lines.length >= maxLines) {
          if (i < words.length - 1) truncated = true;
          return { lines, truncated };
        }
      }
      continue;
    }

    if (currentW + spaceW + wordW <= maxWidthPx) {
      current = `${current} ${word}`;
      currentW += spaceW + wordW;
      continue;
    }

    if (lines.length + 1 >= maxLines) {
      const remaining = [current, ...words.slice(i)].join(" ");
      lines.push(truncateToWidth(remaining, maxWidthPx, fontSizePx));
      return { lines, truncated: true };
    }

    lines.push(current);
    current = "";
    currentW = 0;
    i -= 1;
  }

  if (current.length > 0) lines.push(current);
  return { lines, truncated };
}

export function fitLabelToTile(
  rawLabel: string,
  tileWidth: number,
  tileHeight: number,
  options: FitLabelToTileOptions = {}
): FittedTileLabel {
  const minFontPx = Math.max(9, options.minFontPx ?? 9);
  const safeW = Math.max(24, tileWidth);
  const safeH = Math.max(24, tileHeight);
  const paddingX = Math.max(
    options.minPaddingX ?? 4,
    Math.round(safeW * (options.paddingXRatio ?? 0.085))
  );
  const paddingY = Math.max(
    options.minPaddingY ?? 4,
    Math.round(safeH * (options.paddingYRatio ?? 0.09))
  );

  const contentWidth = Math.max(16, safeW - paddingX * 2);
  const contentHeight = Math.max(
    14,
    safeH - paddingY * 2 - (options.reserveTopPx ?? 0) - (options.reserveBottomPx ?? 0)
  );
  const maxFontPx = Math.max(
    minFontPx,
    Math.min(options.maxFontPx ?? 18, Math.floor(safeW * 0.21))
  );

  const normalized = rawLabel.trim().replace(/\s+/g, " ") || "—";
  const words = normalized.split(" ");

  const candidates: number[] = [];
  for (let s = maxFontPx; s >= minFontPx; s -= 0.5) {
    candidates.push(Math.round(s * 10) / 10);
  }
  if (candidates[candidates.length - 1] !== minFontPx) candidates.push(minFontPx);

  let fallback: FittedTileLabel | null = null;

  for (const fontSizePx of candidates) {
    // Generous lineHeight + 0.35em diacritic vertical safety buffer so Vietnamese marks never clip.
    const lineHeight = fontSizePx <= 11 ? 1.3 : 1.25;
    const lineHeightPx = fontSizePx * lineHeight;
    const diacriticBufferPx = Math.ceil(fontSizePx * 0.36);
    const maxLines = Math.max(
      1,
      Math.floor((contentHeight - diacriticBufferPx) / lineHeightPx)
    );
    const wrapped = wrapLabelAtFont(words, contentWidth, maxLines, fontSizePx);
    const textBlockHeight = wrapped.lines.length * lineHeightPx + diacriticBufferPx;

    const result: FittedTileLabel = {
      lines: wrapped.lines,
      fontSizePx,
      lineHeight,
      lineHeightPx,
      paddingX,
      paddingY,
      contentWidth,
      contentHeight,
      textBlockHeight,
      truncated: wrapped.truncated,
    };

    if (!wrapped.truncated && textBlockHeight <= contentHeight + 0.01) {
      return result;
    }
    if (fontSizePx === minFontPx || !fallback) {
      fallback = result;
    }
  }

  return fallback!;
}
