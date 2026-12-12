export interface RgbaColor {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
  a: number; // 0..1
}

export interface HslaColor {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
  a: number; // 0..1
}

export interface OklchColor {
  l: number; // 0..1
  c: number; // >= 0
  h: number; // 0..360
  a: number; // 0..1
}

export interface WcagContrastReport {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
}

export interface ColorFormats {
  hex: string;
  rgb: string;
  hsl: string;
  oklch: string;
  rgba: RgbaColor;
  hsla: HslaColor;
  oklchObj: OklchColor;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function parseAlpha(raw?: string): number {
  if (!raw) return 1;
  const trimmed = raw.trim();
  if (trimmed.endsWith("%")) {
    const pct = Number.parseFloat(trimmed.slice(0, -1));
    return Number.isFinite(pct) ? clamp(pct / 100, 0, 1) : 1;
  }
  const val = Number.parseFloat(trimmed);
  return Number.isFinite(val) ? clamp(val, 0, 1) : 1;
}

function srgbToLinear(c255: number): number {
  const c = clamp(c255 / 255, 0, 1);
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(lin: number): number {
  const c = clamp(lin, 0, 1);
  const srgb = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.round(clamp(srgb, 0, 1) * 255);
}

export function rgbaToHex(c: RgbaColor): string {
  const r = clamp(Math.round(c.r), 0, 255).toString(16).padStart(2, "0");
  const g = clamp(Math.round(c.g), 0, 255).toString(16).padStart(2, "0");
  const b = clamp(Math.round(c.b), 0, 255).toString(16).padStart(2, "0");
  if (c.a < 0.999) {
    const a = clamp(Math.round(c.a * 255), 0, 255).toString(16).padStart(2, "0");
    return `#${r}${g}${b}${a}`;
  }
  return `#${r}${g}${b}`;
}

export function rgbaToHsla(c: RgbaColor): HslaColor {
  const r = clamp(c.r / 255, 0, 1);
  const g = clamp(c.g / 255, 0, 1);
  const b = clamp(c.b / 255, 0, 1);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r:
        h = ((g - b) / d) % 6;
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h * 10) / 10,
    s: Math.round(s * 1000) / 10,
    l: Math.round(l * 1000) / 10,
    a: Math.round(c.a * 1000) / 1000,
  };
}

export function hslaToRgba(hsl: HslaColor): RgbaColor {
  const h = ((hsl.h % 360) + 360) % 360;
  const s = clamp(hsl.s / 100, 0, 1);
  const l = clamp(hsl.l / 100, 0, 1);

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r1 = 0,
    g1 = 0,
    b1 = 0;
  if (h < 60) {
    r1 = c;
    g1 = x;
  } else if (h < 120) {
    r1 = x;
    g1 = c;
  } else if (h < 180) {
    g1 = c;
    b1 = x;
  } else if (h < 240) {
    g1 = x;
    b1 = c;
  } else if (h < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
    a: clamp(hsl.a, 0, 1),
  };
}

export function rgbaToOklch(c: RgbaColor): OklchColor {
  const r = srgbToLinear(c.r);
  const g = srgbToLinear(c.g);
  const b = srgbToLinear(c.b);

  const l_ = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m_ = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s_ = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const lRoot = Math.cbrt(l_);
  const mRoot = Math.cbrt(m_);
  const sRoot = Math.cbrt(s_);

  const L = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const A = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const B = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;

  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;

  return {
    l: Math.round(clamp(L, 0, 1) * 10000) / 10000,
    c: Math.round(C * 10000) / 10000,
    h: C < 1e-5 ? 0 : Math.round(H * 10) / 10,
    a: Math.round(c.a * 1000) / 1000,
  };
}

export function oklchToRgba(oklch: OklchColor): RgbaColor {
  const L = clamp(oklch.l, 0, 1);
  const C = Math.max(0, oklch.c);
  const hRad = (oklch.h * Math.PI) / 180;
  const A = C * Math.cos(hRad);
  const B = C * Math.sin(hRad);

  const lRoot = L + 0.3963377774 * A + 0.2158037573 * B;
  const mRoot = L - 0.1055613458 * A - 0.0638541728 * B;
  const sRoot = L - 0.0894841775 * A - 1.291485548 * B;

  const l_ = lRoot * lRoot * lRoot;
  const m_ = mRoot * mRoot * mRoot;
  const s_ = sRoot * sRoot * sRoot;

  const rLin = +4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const gLin = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const bLin = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;

  return {
    r: linearToSrgb(rLin),
    g: linearToSrgb(gLin),
    b: linearToSrgb(bLin),
    a: clamp(oklch.a, 0, 1),
  };
}

export function parseColor(raw: string): RgbaColor | null {
  const input = raw.trim();
  if (!input) return null;

  // 1. HEX (#rgb, #rgba, #rrggbb, #rrggbbaa, or bare hex)
  const hexMatch = input.match(/^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3 || hex.length === 4) {
      hex = hex
        .split("")
        .map((ch) => ch + ch)
        .join("");
    }
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  // 2. rgb() / rgba()
  const rgbMatch = input.match(/^rgba?\(([^)]+)\)$/i);
  if (rgbMatch) {
    const body = rgbMatch[1].trim();
    const [rgbPart, alphaPart] = body.split("/").map((s) => s.trim());
    const parts = rgbPart.includes(",")
      ? rgbPart.split(",").map((s) => s.trim())
      : rgbPart.split(/\s+/);
    if (parts.length < 3) return null;

    const parseChannel = (p: string) => {
      if (p.endsWith("%")) {
        return clamp((Number.parseFloat(p.slice(0, -1)) / 100) * 255, 0, 255);
      }
      return clamp(Number.parseFloat(p), 0, 255);
    };

    const r = parseChannel(parts[0]);
    const g = parseChannel(parts[1]);
    const b = parseChannel(parts[2]);
    if ([r, g, b].some(Number.isNaN)) return null;
    const a = parseAlpha(alphaPart ?? parts[3]);
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a };
  }

  // 3. hsl() / hsla()
  const hslMatch = input.match(/^hsla?\(([^)]+)\)$/i);
  if (hslMatch) {
    const body = hslMatch[1].trim();
    const [hslPart, alphaPart] = body.split("/").map((s) => s.trim());
    const parts = hslPart.includes(",")
      ? hslPart.split(",").map((s) => s.trim())
      : hslPart.split(/\s+/);
    if (parts.length < 3) return null;

    const h = Number.parseFloat(parts[0].replace(/deg$/i, ""));
    const s = Number.parseFloat(parts[1].replace(/%$/, ""));
    const l = Number.parseFloat(parts[2].replace(/%$/, ""));
    if ([h, s, l].some(Number.isNaN)) return null;
    const a = parseAlpha(alphaPart ?? parts[3]);
    return hslaToRgba({ h, s, l, a });
  }

  // 4. oklch()
  const oklchMatch = input.match(/^oklch\(([^)]+)\)$/i);
  if (oklchMatch) {
    const body = oklchMatch[1].trim();
    const [valPart, alphaPart] = body.split("/").map((s) => s.trim());
    const parts = valPart.split(/\s+/);
    if (parts.length < 3) return null;

    let l = Number.parseFloat(parts[0]);
    if (parts[0].endsWith("%")) l /= 100;
    const c = Number.parseFloat(parts[1]);
    const h = Number.parseFloat(parts[2].replace(/deg$/i, ""));
    if ([l, c, h].some(Number.isNaN)) return null;
    const a = parseAlpha(alphaPart);
    return oklchToRgba({ l, c, h, a });
  }

  return null;
}

export function formatAllColorFormats(rgba: RgbaColor): ColorFormats {
  const hex = rgbaToHex(rgba);
  const hsla = rgbaToHsla(rgba);
  const oklchObj = rgbaToOklch(rgba);
  const alphaSuffix = rgba.a < 0.999 ? ` / ${Math.round(rgba.a * 100) / 100}` : "";

  const rgb =
    rgba.a < 0.999
      ? `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${Math.round(rgba.a * 1000) / 1000})`
      : `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`;

  const hsl =
    rgba.a < 0.999
      ? `hsla(${Math.round(hsla.h)}, ${Math.round(hsla.s)}%, ${Math.round(hsla.l)}%, ${hsla.a})`
      : `hsl(${Math.round(hsla.h)}, ${Math.round(hsla.s)}%, ${Math.round(hsla.l)}%)`;

  const oklch = `oklch(${oklchObj.l.toFixed(3)} ${oklchObj.c.toFixed(3)} ${Math.round(oklchObj.h)}${alphaSuffix})`;

  return { hex, rgb, hsl, oklch, rgba, hsla, oklchObj };
}

export function getRelativeLuminance(rgba: RgbaColor): number {
  const r = srgbToLinear(rgba.r);
  const g = srgbToLinear(rgba.g);
  const b = srgbToLinear(rgba.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeWcagContrast(fg: RgbaColor, bg: RgbaColor): WcagContrastReport {
  // Composite semi-transparent foreground over opaque/effective background
  const alpha = clamp(fg.a, 0, 1);
  const compositedFg: RgbaColor =
    alpha < 1
      ? {
          r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
          g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
          b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
          a: 1,
        }
      : fg;

  const l1 = getRelativeLuminance(compositedFg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;

  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
    aaaLarge: ratio >= 4.5,
  };
}

/**
 * Finds the closest foreground color (varying OKLCH lightness while keeping hue and chroma)
 * that satisfies the requested WCAG contrast ratio against the given background.
 */
export function suggestNearestPassingColor(
  fg: RgbaColor,
  bg: RgbaColor,
  targetRatio = 4.5
): { color: RgbaColor; hex: string; ratio: number } | null {
  const current = computeWcagContrast(fg, bg);
  if (current.ratio >= targetRatio) {
    return { color: fg, hex: rgbaToHex(fg), ratio: current.ratio };
  }

  const baseOklch = rgbaToOklch(fg);
  let bestCandidate: { color: RgbaColor; ratio: number; dist: number } | null = null;

  for (let i = 0; i <= 200; i++) {
    const l = i / 200;
    const candidate = oklchToRgba({
      l,
      c: baseOklch.c,
      h: baseOklch.h,
      a: 1,
    });
    const report = computeWcagContrast(candidate, bg);
    if (report.ratio >= targetRatio) {
      const dist = Math.abs(l - baseOklch.l);
      if (!bestCandidate || dist < bestCandidate.dist) {
        bestCandidate = { color: candidate, ratio: report.ratio, dist };
      }
    }
  }

  if (!bestCandidate) return null;
  return {
    color: bestCandidate.color,
    hex: rgbaToHex(bestCandidate.color),
    ratio: bestCandidate.ratio,
  };
}
