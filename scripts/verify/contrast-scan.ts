// scripts/verify/contrast-scan.ts — Comprehensive contrast verification across all UI chrome classes for /, /lists, and /pick in Day & Night themes
export {};

interface ColorRGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): ColorRGB {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}

function srgbToLinear(c: number): number {
  const norm = c / 255;
  return norm <= 0.04045 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4);
}

function getRelativeLuminance(rgb: ColorRGB): number {
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function computeContrastRatio(hexFg: string, hexBg: string): number {
  const lum1 = getRelativeLuminance(hexToRgb(hexFg));
  const lum2 = getRelativeLuminance(hexToRgb(hexBg));
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

interface ChromeTarget {
  section: string;
  element: string;
  theme: "day" | "night";
  type: "text" | "icon";
  fgName: string;
  fgHex: string;
  bgName: string;
  bgHex: string;
}

const CHROME_SCAN_MATRIX: ChromeTarget[] = [
  // 1. App Header & Navigation Bar
  { section: "Header", element: "Brand Title", theme: "day", type: "text", fgName: "rose-900", fgHex: "#881337", bgName: "day-header-bg", bgHex: "#fff5f2" },
  { section: "Header", element: "Brand Title", theme: "night", type: "text", fgName: "amber-300", fgHex: "#fcd34d", bgName: "night-header-bg", bgHex: "#0c0d1c" },
  { section: "Header", element: "Nav Link (active)", theme: "day", type: "text", fgName: "rose-900", fgHex: "#881337", bgName: "rose-100", bgHex: "#ffe4e6" },
  { section: "Header", element: "Nav Link (active)", theme: "night", type: "text", fgName: "amber-200", fgHex: "#fde68a", bgName: "ink-active", bgHex: "#15172b" },
  { section: "Header", element: "Nav Link (inactive)", theme: "day", type: "text", fgName: "zinc-700", fgHex: "#3f3f46", bgName: "day-header-bg", bgHex: "#fff5f2" },
  { section: "Header", element: "Nav Link (inactive)", theme: "night", type: "text", fgName: "zinc-300", fgHex: "#d4d4d8", bgName: "night-header-bg", bgHex: "#0c0d1c" },
  { section: "Header", element: "Sound Toggle Icon", theme: "day", type: "icon", fgName: "rose-700", fgHex: "#be123c", bgName: "day-btn-white", bgHex: "#ffffff" },
  { section: "Header", element: "Sound Toggle Icon", theme: "night", type: "icon", fgName: "amber-300", fgHex: "#fcd34d", bgName: "ink-btn-bg", bgHex: "#101222" },

  // 2. /pick Slim Control Bar
  { section: "Pick Slim Bar", element: "List Dropdown Trigger", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "white", bgHex: "#ffffff" },
  { section: "Pick Slim Bar", element: "List Dropdown Trigger", theme: "night", type: "text", fgName: "cream (#fffbeb)", fgHex: "#fffbeb", bgName: "ink-bar (#101222)", bgHex: "#101222" },
  { section: "Pick Slim Bar", element: "Manage Button", theme: "day", type: "text", fgName: "zinc-800", fgHex: "#27272a", bgName: "white", bgHex: "#ffffff" },
  { section: "Pick Slim Bar", element: "Manage Button", theme: "night", type: "text", fgName: "cream (#fffbeb)", fgHex: "#fffbeb", bgName: "ink-btn (#181a2e)", bgHex: "#181a2e" },
  { section: "Pick Slim Bar", element: "Pool Badge", theme: "day", type: "text", fgName: "rose-900", fgHex: "#881337", bgName: "rose-200", bgHex: "#fecdd3" },
  { section: "Pick Slim Bar", element: "Pool Badge", theme: "night", type: "text", fgName: "zinc-950", fgHex: "#09090b", bgName: "amber-400", bgHex: "#fbbf24" },
  { section: "Pick Slim Bar", element: "Drama Selector Label", theme: "day", type: "text", fgName: "amber-950", fgHex: "#451a03", bgName: "amber-100", bgHex: "#fef3c7" },
  { section: "Pick Slim Bar", element: "Drama Selector Label", theme: "night", type: "text", fgName: "amber-200", fgHex: "#fde68a", bgName: "ink-box (#131526)", bgHex: "#131526" },
  { section: "Pick Slim Bar", element: "Focus Mode Button", theme: "day", type: "text", fgName: "zinc-800", fgHex: "#27272a", bgName: "white", bgHex: "#ffffff" },
  { section: "Pick Slim Bar", element: "Focus Mode Button", theme: "night", type: "text", fgName: "cream (#fffbeb)", fgHex: "#fffbeb", bgName: "ink-btn (#181a2e)", bgHex: "#181a2e" },

  // 3. Floating Edge History Bar & Panel
  { section: "History Edge Bar", element: "Count Pill", theme: "day", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "rose-700", bgHex: "#be123c" },
  { section: "History Edge Bar", element: "Count Pill", theme: "night", type: "text", fgName: "zinc-950", fgHex: "#09090b", bgName: "amber-400", bgHex: "#fbbf24" },
  { section: "History Edge Bar", element: "Latest Pick Text", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "white", bgHex: "#ffffff" },
  { section: "History Edge Bar", element: "Latest Pick Text", theme: "night", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "ink-panel (#0d0e1b)", bgHex: "#0d0e1b" },
  { section: "History Panel", element: "Clear History Action", theme: "day", type: "text", fgName: "red-700", fgHex: "#b91c1c", bgName: "white", bgHex: "#ffffff" },
  { section: "History Panel", element: "Clear History Action", theme: "night", type: "text", fgName: "rose-300", fgHex: "#fda4af", bgName: "ink-panel (#0d0e1b)", bgHex: "#0d0e1b" },

  // 4. Right-hand Pool Drawer
  { section: "Pool Drawer", element: "Drawer Title", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "white", bgHex: "#ffffff" },
  { section: "Pool Drawer", element: "Drawer Title", theme: "night", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "ink-drawer (#0c0d1c)", bgHex: "#0c0d1c" },
  { section: "Pool Drawer", element: "Item Row Label", theme: "day", type: "text", fgName: "zinc-800", fgHex: "#27272a", bgName: "zinc-50", bgHex: "#fafafa" },
  { section: "Pool Drawer", element: "Item Row Label", theme: "night", type: "text", fgName: "zinc-200", fgHex: "#e4e4e7", bgName: "ink-row (#151728)", bgHex: "#151728" },
  { section: "Pool Drawer", element: "Odds Percentage Pill", theme: "day", type: "text", fgName: "emerald-800", fgHex: "#065f46", bgName: "emerald-100", bgHex: "#d1fae5" },
  { section: "Pool Drawer", element: "Odds Percentage Pill", theme: "night", type: "text", fgName: "emerald-300", fgHex: "#6ee7b7", bgName: "ink-emerald (#062d1f)", bgHex: "#062d1f" },

  // 5. Result Modal & Exclusion Chip
  { section: "Result Modal", element: "Winner Nameplate", theme: "day", type: "text", fgName: "zinc-950", fgHex: "#09090b", bgName: "gold-glow (#fef3c7)", bgHex: "#fef3c7" },
  { section: "Result Modal", element: "Winner Nameplate", theme: "night", type: "text", fgName: "zinc-50", fgHex: "#fafafa", bgName: "night-glow (#1a1322)", bgHex: "#1a1322" },
  { section: "Result Modal", element: "Exclusion Button", theme: "day", type: "text", fgName: "amber-950", fgHex: "#451a03", bgName: "amber-200", bgHex: "#fde68a" },
  { section: "Result Modal", element: "Exclusion Button", theme: "night", type: "text", fgName: "zinc-950", fgHex: "#09090b", bgName: "amber-400", bgHex: "#fbbf24" },
  { section: "Result Modal", element: "Dismiss Button", theme: "day", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "rose-600", bgHex: "#e11d48" },
  { section: "Result Modal", element: "Dismiss Button", theme: "night", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "rose-700", bgHex: "#be123c" },

  // 6. Focus Mode Top Handle
  { section: "Focus Mode", element: "Top Edge Handle Bar", theme: "day", type: "icon", fgName: "amber-700", fgHex: "#b45309", bgName: "day-edge-pill (#fff5f2)", bgHex: "#fff5f2" },
  { section: "Focus Mode", element: "Top Edge Handle Bar", theme: "night", type: "icon", fgName: "amber-300", fgHex: "#fcd34d", bgName: "night-edge-pill (#101222)", bgHex: "#101222" },
];

console.log("=== RUNNING EXTENDED UI CHROME CONTRAST SCAN (DAY & NIGHT) ===");
console.log(`Auditing ${CHROME_SCAN_MATRIX.length} UI chrome elements across /, /lists, and /pick...\n`);

let passedCount = 0;
let failureCount = 0;

for (const item of CHROME_SCAN_MATRIX) {
  const ratio = computeContrastRatio(item.fgHex, item.bgHex);
  const minRequired = item.type === "text" ? 4.5 : 3.0;
  const isPass = ratio >= minRequired;

  const status = isPass ? "✓ PASS" : "✗ FAIL";
  const label = `[${item.theme.toUpperCase()}] ${item.section} -> ${item.element} [${item.type}]`;

  console.log(
    `${status} ${label.padEnd(58)} | ratio: ${ratio.toFixed(2)}:1 (min ${minRequired}:1) | ${item.fgName} on ${item.bgName}`
  );

  if (isPass) {
    passedCount += 1;
  } else {
    failureCount += 1;
  }
}

console.log(`\nScan Summary: ${passedCount}/${CHROME_SCAN_MATRIX.length} passed.`);

if (failureCount > 0) {
  throw new Error(`Contrast scan failed: ${failureCount} UI chrome elements failed WCAG AA requirements!`);
}

console.log("=== ALL UI CHROME CLASSES SATISFY WCAG AA (>= 4.5 text, >= 3.0 icons) ===");
