"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { motion, useReducedMotion } from "framer-motion";

// ============================================================================
// TIMING & TUNING CONSTANTS
// ============================================================================

/** Default full reveal duration in seconds. */
export const DEFAULT_DURATION_SEC = 3.0;
/** Duration of the initial white ignition flash (1–2 frames at 60fps). */
export const IGNITION_FLASH_SEC = 0.032;
/** Duration of the rapid per-particle blink sequence before locking solid. */
export const FLICKER_DURATION_SEC = 0.26;
/** Duration of the color lerp from idle tone to target image RGB. */
export const COLOR_LERP_SEC = 0.2;
/** Normalized progress p at which the sharp <img> crossfade begins. */
export const RESOLVE_START_P = 0.85;
/** Duration of the final <img> crossfade and canvas fade-out in seconds. */
export const RESOLVE_FADE_SEC = 0.5;
/** Reduced-motion crossfade duration in seconds. */
export const REDUCED_MOTION_FADE_SEC = 0.3;
/** Maximum delta-time step in seconds (prevents jumps after tab switch). */
export const MAX_DELTA_SEC = 0.05;
/** Hard cap on total particle count for mobile/desktop performance. */
export const MAX_PARTICLES = 14000;
/** Fraction of idle particles that emit a brief bright spark per second. */
export const IDLE_SPARK_RATIO = 0.02;
/** Duration of each brief idle spark in seconds. */
export const IDLE_SPARK_DURATION_SEC = 0.16;

const TWO_PI = Math.PI * 2;
const REVEAL_THRESHOLD_SCALE = 0.86;

// Detect host endianness once for fast ImageData Uint32Array writes.
const IS_LITTLE_ENDIAN = (() => {
  const buf = new ArrayBuffer(4);
  new Uint32Array(buf)[0] = 0x0a0b0c0d;
  return new Uint8Array(buf)[0] === 0x0d;
})();

function packRGBA(r: number, g: number, b: number, a: number): number {
  if (IS_LITTLE_ENDIAN) {
    return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }
  return ((r << 24) | (g << 16) | (b << 8) | a) >>> 0;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function smoothstep01(x: number): number {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  const inv = 1 - x;
  return 1 - inv * inv * inv;
}

// ============================================================================
// 1. HEADLESS ENGINE (SSR-safe, deterministic, zero per-frame allocations)
// ============================================================================

export type SparkOrigin =
  | "center"
  | "top-left"
  | "random"
  | { x: number; y: number };

export type SparkPhase = "waiting" | "revealing" | "resolving" | "done" | "error";

/**
 * Deterministic 32-bit seeded PRNG (Mulberry32).
 * Safe for SSR and repeatable across renders and unit tests.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next(): number {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Samples an ImageData-like buffer into a packed Uint8Array of RGB triples
 * (length = cols * rows * 3) using object-fit: cover math and a Rec. 709
 * luminance contrast stretch.
 */
export function averageCells(
  imageData: {
    data: Uint8ClampedArray | Uint8Array | number[];
    width: number;
    height: number;
  },
  W: number,
  H: number,
  cell: number
): Uint8Array {
  const safeCell = Math.max(1, Math.round(cell));
  const cols = Math.max(1, Math.floor(W / safeCell));
  const rows = Math.max(1, Math.floor(H / safeCell));
  const total = cols * rows;
  const out = new Uint8Array(total * 3);

  const srcW = imageData.width;
  const srcH = imageData.height;
  if (srcW <= 0 || srcH <= 0 || W <= 0 || H <= 0) {
    return out;
  }

  const { data } = imageData;

  // object-fit: cover crop window in source image coordinates
  const srcRatio = srcW / srcH;
  const dstRatio = W / H;
  let cropX = 0;
  let cropY = 0;
  let cropW = srcW;
  let cropH = srcH;

  if (srcRatio > dstRatio) {
    cropW = srcH * dstRatio;
    cropX = (srcW - cropW) * 0.5;
  } else if (srcRatio < dstRatio) {
    cropH = srcW / dstRatio;
    cropY = (srcH - cropH) * 0.5;
  }

  const rawR = new Float32Array(total);
  const rawG = new Float32Array(total);
  const rawB = new Float32Array(total);
  const rawLum = new Float32Array(total);

  let minLum = 255;
  let maxLum = 0;

  for (let r = 0; r < rows; r++) {
    const y0 = Math.floor(cropY + (r / rows) * cropH);
    const y1 = Math.min(
      srcH,
      Math.max(y0 + 1, Math.floor(cropY + ((r + 1) / rows) * cropH))
    );
    const stepY = Math.max(1, Math.floor((y1 - y0) / 4));

    for (let c = 0; c < cols; c++) {
      const x0 = Math.floor(cropX + (c / cols) * cropW);
      const x1 = Math.min(
        srcW,
        Math.max(x0 + 1, Math.floor(cropX + ((c + 1) / cols) * cropW))
      );
      const stepX = Math.max(1, Math.floor((x1 - x0) / 4));

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let samples = 0;

      for (let y = y0; y < y1; y += stepY) {
        const rowOff = y * srcW;
        for (let x = x0; x < x1; x += stepX) {
          const p = (rowOff + x) * 4;
          sumR += data[p];
          sumG += data[p + 1];
          sumB += data[p + 2];
          samples++;
        }
      }

      const idx = r * cols + c;
      const avgR = samples > 0 ? sumR / samples : 0;
      const avgG = samples > 0 ? sumG / samples : 0;
      const avgB = samples > 0 ? sumB / samples : 0;
      const lum = 0.2126 * avgR + 0.7152 * avgG + 0.0722 * avgB;

      rawR[idx] = avgR;
      rawG[idx] = avgG;
      rawB[idx] = avgB;
      rawLum[idx] = lum;

      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
    }
  }

  // Rec. 709 contrast stretch (preserve hue while expanding dynamic range)
  const range = maxLum - minLum;
  const doStretch = range > 4 && range < 245;
  const invRange = doStretch ? 255 / range : 1;

  for (let i = 0; i < total; i++) {
    let rVal = rawR[i];
    let gVal = rawG[i];
    let bVal = rawB[i];

    if (doStretch) {
      const lum = rawLum[i];
      const stretchedLum = (lum - minLum) * invRange;
      if (lum > 1e-3) {
        const scale = stretchedLum / lum;
        // Blend 65% stretched, 35% original to avoid clipping saturated tones
        const blend = 0.35 + 0.65 * scale;
        rVal *= blend;
        gVal *= blend;
        bVal *= blend;
      } else {
        rVal = stretchedLum;
        gVal = stretchedLum;
        bVal = stretchedLum;
      }
    }

    const o = i * 3;
    out[o] = clampByte(Math.round(rVal));
    out[o + 1] = clampByte(Math.round(gVal));
    out[o + 2] = clampByte(Math.round(bVal));
  }

  return out;
}

/**
 * Generates a soft deterministic synthetic RGB field used when cross-origin
 * pixel reads are blocked by browser CORS policy.
 */
export function createSyntheticColorField(
  cols: number,
  rows: number,
  seed = 1337,
  isDark = true
): Uint8Array {
  const total = Math.max(0, cols * rows);
  const out = new Uint8Array(total * 3);
  if (total === 0) return out;

  const rand = mulberry32(seed ^ 0x9e3779b9);
  const hueBase = rand() * 360;

  for (let r = 0; r < rows; r++) {
    const ny = rows > 1 ? r / (rows - 1) : 0.5;
    for (let c = 0; c < cols; c++) {
      const nx = cols > 1 ? c / (cols - 1) : 0.5;
      const dx = nx - 0.5;
      const dy = ny - 0.5;
      const radial = Math.max(0, 1 - Math.hypot(dx, dy) * 1.15);
      const jitter = (rand() - 0.5) * 14;
      const base = isDark ? 36 : 195;
      const shift = Math.sin(nx * 3.2 + hueBase) * 24 + Math.cos(ny * 2.8) * 22;

      const o = (r * cols + c) * 3;
      out[o] = clampByte(base + radial * 70 + shift + jitter);
      out[o + 1] = clampByte(base + radial * 64 + shift * 0.6 + jitter);
      out[o + 2] = clampByte(base + radial * 84 - shift * 0.4 + jitter);
    }
  }

  return out;
}

/** Parses a CSS hex color (#rgb or #rrggbb) into [r, g, b]. */
function parseHexColor(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace(/^#/, "");
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return [r, g, b];
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return [r, g, b];
  }
  return null;
}

export interface CreateSparkFieldOptions {
  /** Pixel buffer width. */
  width: number;
  /** Pixel buffer height. */
  height: number;
  /** Cell size in buffer pixels. */
  cellSize: number;
  /** Deterministic PRNG seed. */
  seed?: number;
  /** Particle density multiplier (0.5 to 2). Default: 1. */
  density?: number;
  /** Idle twinkle intensity (0 to 1). Default: 0.85. */
  twinkle?: number;
  /** Optional idle hex color palette; defaults to monochrome. */
  colors?: string[];
  /** Dark mode flag for default monochrome idle dots. Default: true. */
  isDark?: boolean;
}

export interface SparkField {
  readonly count: number;
  readonly cols: number;
  readonly rows: number;
  readonly width: number;
  readonly height: number;
  readonly cellSize: number;
  stepIdle: (dt: number, t: number) => void;
  setTargets: (rgb: Uint8Array | null, origin?: SparkOrigin) => void;
  draw: (buf: Uint32Array, t: number, progress: number) => void;
  setTheme: (isDark: boolean, colors?: string[]) => void;
  setTwinkle: (twinkle: number) => void;
}

/**
 * Creates a deterministic, typed-array-backed particle field for AIImageSpark.
 * Zero per-frame object allocations in stepIdle() and draw().
 */
export function createSparkField({
  width,
  height,
  cellSize,
  seed = 1337,
  density = 1,
  twinkle = 0.85,
  colors,
  isDark = true,
}: CreateSparkFieldOptions): SparkField {
  const bufW = Math.max(1, Math.floor(width));
  const bufH = Math.max(1, Math.floor(height));
  const safeCell = Math.max(1, Math.round(cellSize));
  const cols = Math.max(1, Math.floor(bufW / safeCell));
  const rows = Math.max(1, Math.floor(bufH / safeCell));
  const count = cols * rows;

  const clampedDensity = Math.min(2, Math.max(0.5, density));
  let twinkleIntensity = clamp01(twinkle);
  let darkMode = isDark;

  // Per-particle typed arrays (no per-frame allocations)
  const phase = new Float32Array(count);
  const twinkleFreq = new Float32Array(count);
  const baseAlpha = new Float32Array(count);
  const revealThreshold = new Float32Array(count);
  const targetRGB = new Uint8Array(count * 3);
  /** 0 = idle, 1 = igniting/flickering, 2 = locked solid */
  const lockState = new Uint8Array(count);
  const igniteTime = new Float32Array(count);

  // Precomputed geometry & per-particle variation
  const jitterX = new Float32Array(count);
  const jitterY = new Float32Array(count);
  const restSizes = new Uint8Array(count);
  const radialWeight = new Float32Array(count);
  const diagPos = new Float32Array(count);
  const flickerBlinks = new Uint8Array(count);
  const flickerPhase = new Float32Array(count);
  const noiseVal = new Float32Array(count);
  const idleVisible = new Uint8Array(count);
  const idleColorIdx = new Uint8Array(count);

  // Brief spark state (~2% of dots spark every second)
  const sparkTimer = new Float32Array(count);
  const sparkActiveUntil = new Float32Array(count);

  let parsedColors: [number, number, number][] = [];
  function updatePalette(nextDark: boolean, nextColors?: string[]) {
    darkMode = nextDark;
    parsedColors = [];
    if (nextColors && nextColors.length > 0) {
      for (let i = 0; i < nextColors.length; i++) {
        const parsed = parseHexColor(nextColors[i]);
        if (parsed) parsedColors.push(parsed);
      }
    }
  }
  updatePalette(isDark, colors);

  const rand = mulberry32(seed);
  const cx = (cols - 1) * 0.5;
  const cy = (rows - 1) * 0.5;
  const maxDist = Math.hypot(cx || 1, cy || 1);
  const maxDiag = Math.max(1, cols + rows - 2);

  // Rest dot size is 1–2px (scaled proportionally if cell > 6 due to DPR)
  const baseDotMin = safeCell >= 8 ? 2 : 1;
  const baseDotMax = safeCell >= 5 ? Math.max(2, Math.round(safeCell * 0.28)) : 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      phase[i] = rand() * TWO_PI;
      twinkleFreq[i] = 0.6 + rand() * 2.0; // 0.6 to 2.6 Hz

      const dist = Math.hypot(c - cx, r - cy) / maxDist;
      const radial = Math.max(0.22, 1 - dist * 0.72);
      radialWeight[i] = radial;

      baseAlpha[i] = (0.35 + rand() * 0.55) * radial;
      diagPos[i] = (c + r) / maxDiag;

      const dotSize = rand() > 0.45 ? baseDotMax : baseDotMin;
      restSizes[i] = Math.min(safeCell, dotSize);
      const maxJitter = Math.max(0, safeCell - restSizes[i]);
      jitterX[i] = rand() * maxJitter;
      jitterY[i] = rand() * maxJitter;

      flickerBlinks[i] = 3 + Math.floor(rand() * 3); // 3, 4, or 5 blinks
      flickerPhase[i] = rand();
      noiseVal[i] = rand();

      // Density modulates how many edge dots are active while waiting
      const keepProb = Math.min(1, clampedDensity * (0.45 + 0.55 * radial));
      idleVisible[i] = rand() <= keepProb ? 1 : 0;
      idleColorIdx[i] = Math.floor(rand() * 255);

      sparkTimer[i] = rand() * 1.4;
      sparkActiveUntil[i] = -1;
      lockState[i] = 0;
      revealThreshold[i] = 1;
    }
  }

  let hasTargets = false;

  function stepIdle(dt: number, t: number): void {
    const safeDt = Math.min(MAX_DELTA_SEC, Math.max(0, dt));
    for (let i = 0; i < count; i++) {
      if (lockState[i] !== 0) continue;
      sparkTimer[i] -= safeDt;
      if (sparkTimer[i] <= 0) {
        sparkTimer[i] = 0.75 + ((i * 73 + Math.floor(t * 17)) % 100) * 0.008;
        // ~2% of particles spark on any given cycle
        const hash = ((i * 2654435761 + Math.floor(t * 100)) >>> 0) % 100;
        if (hash < IDLE_SPARK_RATIO * 100) {
          sparkActiveUntil[i] = t + IDLE_SPARK_DURATION_SEC;
        }
      }
    }
  }

  function setTargets(
    rgb: Uint8Array | null,
    origin: SparkOrigin = "center"
  ): void {
    lockState.fill(0);
    igniteTime.fill(0);

    if (!rgb) {
      hasTargets = false;
      return;
    }

    hasTargets = true;
    const len = Math.min(count * 3, rgb.length);
    for (let i = 0; i < len; i++) {
      targetRGB[i] = rgb[i];
    }

    // Determine focus point in grid coordinates
    let ox = (cols - 1) * 0.5;
    let oy = (rows - 1) * 0.5;
    if (origin === "top-left") {
      ox = 0;
      oy = 0;
    } else if (origin === "random") {
      const oRand = mulberry32((seed ^ 0x517cc1b7) >>> 0);
      ox = oRand() * (cols - 1);
      oy = oRand() * (rows - 1);
    } else if (typeof origin === "object" && origin !== null) {
      ox = clamp01(origin.x) * (cols - 1);
      oy = clamp01(origin.y) * (rows - 1);
    }

    const maxOriginDist =
      Math.max(
        Math.hypot(ox, oy),
        Math.hypot(cols - 1 - ox, oy),
        Math.hypot(ox, rows - 1 - oy),
        Math.hypot(cols - 1 - ox, rows - 1 - oy)
      ) || 1;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const normDist = Math.hypot(c - ox, r - oy) / maxOriginDist;
        // 70% distance from focus point + 30% seeded noise
        const rawThreshold = 0.7 * normDist + 0.3 * noiseVal[i];
        revealThreshold[i] = rawThreshold * REVEAL_THRESHOLD_SCALE;
      }
    }
  }

  function drawRect(
    buf: Uint32Array,
    x: number,
    y: number,
    w: number,
    h: number,
    rgba: number
  ): void {
    const x0 = x < 0 ? 0 : x | 0;
    const y0 = y < 0 ? 0 : y | 0;
    const x1 = x0 + (w | 0) > bufW ? bufW : x0 + (w | 0);
    const y1 = y0 + (h | 0) > bufH ? bufH : y0 + (h | 0);
    for (let py = y0; py < y1; py++) {
      const rowStart = py * bufW;
      for (let px = x0; px < x1; px++) {
        buf[rowStart + px] = rgba;
      }
    }
  }

  function draw(buf: Uint32Array, t: number, progress: number): void {
    buf.fill(0);

    const p = clamp01(progress);
    const monoBase = darkMode ? 255 : 12;
    const hasCustomPalette = parsedColors.length > 0;
    const paletteLen = parsedColors.length;

    // Slow diagonal brightness wave across the idle field
    const wavePhase = t * 0.9;
    // Unlocked idle particles fade out as p grows so no leftover noise remains
    const globalIdleFade = hasTargets ? Math.max(0, 1 - p * 1.18) : 1;

    for (let r = 0; r < rows; r++) {
      const cellY = r * safeCell;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const cellX = c * safeCell;

        // Trigger ignition when progress crosses this particle's threshold
        if (hasTargets && lockState[i] === 0 && p >= revealThreshold[i]) {
          lockState[i] = 1;
          igniteTime[i] = t;
        }

        const state = lockState[i];

        if (state === 2) {
          // Locked solid at full cell size
          const o = i * 3;
          const rgba = packRGBA(
            targetRGB[o],
            targetRGB[o + 1],
            targetRGB[o + 2],
            255
          );
          drawRect(buf, cellX, cellY, safeCell, safeCell, rgba);
          continue;
        }

        // Determine idle color for this particle
        let idleR = monoBase;
        let idleG = monoBase;
        let idleB = monoBase;
        if (hasCustomPalette) {
          const pal = parsedColors[idleColorIdx[i] % paletteLen];
          idleR = pal[0];
          idleG = pal[1];
          idleB = pal[2];
        }

        if (state === 1) {
          const age = Math.max(0, t - igniteTime[i]);
          if (age >= FLICKER_DURATION_SEC) {
            lockState[i] = 2;
            const o = i * 3;
            const rgba = packRGBA(
              targetRGB[o],
              targetRGB[o + 1],
              targetRGB[o + 2],
              255
            );
            drawRect(buf, cellX, cellY, safeCell, safeCell, rgba);
            continue;
          }

          const u = age / FLICKER_DURATION_SEC;
          const sizeEase = easeOutCubic(u);
          const rest = restSizes[i];
          const curSize = Math.max(
            1,
            Math.round(rest + (safeCell - rest) * sizeEase)
          );
          const curX = Math.round(cellX + jitterX[i] * (1 - sizeEase));
          const curY = Math.round(cellY + jitterY[i] * (1 - sizeEase));

          // 1–2 frame bright white ignition flash
          if (age < IGNITION_FLASH_SEC) {
            const flashRgba = packRGBA(255, 255, 255, 255);
            drawRect(buf, curX, curY, curSize, curSize, flashRgba);
            continue;
          }

          // Rapid 3–5 on/off blinks with decaying amplitude
          const cycles = flickerBlinks[i] * 2;
          const blinkWave = Math.sin(
            u * cycles * Math.PI + flickerPhase[i] * Math.PI
          );
          const decay = 1 - u;
          const alphaNorm =
            blinkWave >= 0 ? 1 : Math.max(0.12, 1 - decay * 0.88);

          // Color lerp from idle tone to target RGB over ~200ms
          const colorT = clamp01(age / COLOR_LERP_SEC);
          const o = i * 3;
          const cr = Math.round(idleR + (targetRGB[o] - idleR) * colorT);
          const cg = Math.round(idleG + (targetRGB[o + 1] - idleG) * colorT);
          const cb = Math.round(idleB + (targetRGB[o + 2] - idleB) * colorT);
          const ca = clampByte(Math.round(alphaNorm * 255));

          drawRect(
            buf,
            curX,
            curY,
            curSize,
            curSize,
            packRGBA(cr, cg, cb, ca)
          );
          continue;
        }

        // Phase 1: Waiting / ahead of wave
        if (idleVisible[i] === 0 || globalIdleFade <= 0.005) continue;

        // Smoothstep over sin(2π·freq·t + phase) raised to power of 2
        const s = 0.5 + 0.5 * Math.sin(TWO_PI * twinkleFreq[i] * t + phase[i]);
        const sm = smoothstep01(s);
        let alpha = sm * sm * baseAlpha[i] * twinkleIntensity;

        // Slow diagonal brightness wave
        const diagWave =
          0.65 + 0.35 * Math.sin(diagPos[i] * Math.PI * 3.0 - wavePhase);
        alpha *= diagWave;

        // Brief bright spark (~2% of dots)
        if (t <= sparkActiveUntil[i]) {
          const sparkRem = clamp01(
            (sparkActiveUntil[i] - t) / IDLE_SPARK_DURATION_SEC
          );
          alpha = Math.max(alpha, 0.92 * sparkRem);
        }

        // Fade down as wave approaches this particle
        if (hasTargets) {
          const distAhead = revealThreshold[i] - p;
          const approachFade = distAhead < 0.14 ? clamp01(distAhead / 0.14) : 1;
          alpha *= globalIdleFade * approachFade;
        }

        const byteAlpha = clampByte(Math.round(alpha * 255));
        if (byteAlpha <= 2) continue;

        // Subtle ~1px breathing drift
        const driftX = Math.sin(t * 0.7 + phase[i]);
        const driftY = Math.cos(t * 0.55 + phase[i] * 1.3);
        const px = Math.round(cellX + jitterX[i] + driftX);
        const py = Math.round(cellY + jitterY[i] + driftY);
        const sz = restSizes[i];

        drawRect(
          buf,
          px,
          py,
          sz,
          sz,
          packRGBA(idleR, idleG, idleB, byteAlpha)
        );
      }
    }
  }

  return {
    get count() {
      return count;
    },
    get cols() {
      return cols;
    },
    get rows() {
      return rows;
    },
    get width() {
      return bufW;
    },
    get height() {
      return bufH;
    },
    get cellSize() {
      return safeCell;
    },
    stepIdle,
    setTargets,
    draw,
    setTheme(nextDark: boolean, nextColors?: string[]) {
      updatePalette(nextDark, nextColors);
    },
    setTwinkle(nextTwinkle: number) {
      twinkleIntensity = clamp01(nextTwinkle);
    },
  };
}

// ============================================================================
// 2. COMPONENT & RENDER LOOP
// ============================================================================

export interface AIImageSparkHandle {
  replay: () => void;
}

export interface AIImageSparkProps {
  /** Image URL. Empty or null keeps the field in the waiting twinkle state. */
  src?: string | null;
  /** Accessible alt text for the revealed image. */
  alt: string;
  /** Explicitly indicate model generation is in progress. */
  generating?: boolean;
  /** Container aspect ratio (width / height). Default: 1. */
  aspectRatio?: number;
  /** Optional prompt caption rendered beneath the frame. */
  prompt?: string;
  /** Grid cell size in CSS pixels (4–6px recommended; auto-chosen if omitted). */
  cellSize?: number;
  /** Idle particle density multiplier (0.5 to 2). Default: 1. */
  density?: number;
  /** Reveal wave focus point. Default: "center". */
  origin?: SparkOrigin;
  /** Reveal duration in seconds. Default: 3. */
  duration?: number;
  /** Idle twinkle intensity (0 to 1). Default: 0.85. */
  twinkle?: number;
  /** Optional idle hex color tints; defaults to monochrome. */
  colors?: string[];
  /** CORS mode for canvas pixel sampling. Default: "anonymous". */
  crossOrigin?: "" | "anonymous" | "use-credentials";
  /** Deterministic PRNG seed. Default: 1337. */
  seed?: number;
  /** Called once the final image has resolved. */
  onReveal?: () => void;
  /** Called when image loading fails. */
  onImageError?: (error: Error) => void;
  /** Optional extra class names for the outer figure. */
  className?: string;
}

function chooseCellSize(
  width: number,
  height: number,
  requested?: number
): { cellCss: number; cols: number; rows: number } {
  // Auto-choose 4..6px based on container area when not specified
  const area = width * height;
  let cellCss =
    typeof requested === "number"
      ? Math.min(8, Math.max(3, Math.round(requested)))
      : area > 220000
        ? 6
        : area > 110000
          ? 5
          : 4;

  let cols = Math.max(1, Math.floor(width / cellCss));
  let rows = Math.max(1, Math.floor(height / cellCss));

  // Enforce ~14,000 particle cap
  if (cols * rows > MAX_PARTICLES) {
    const scale = Math.sqrt((cols * rows) / MAX_PARTICLES);
    cellCss = Math.max(cellCss + 1, Math.ceil(cellCss * scale));
    cols = Math.max(1, Math.floor(width / cellCss));
    rows = Math.max(1, Math.floor(height / cellCss));
  }

  return { cellCss, cols, rows };
}

export const AIImageSpark = forwardRef<AIImageSparkHandle, AIImageSparkProps>(
  function AIImageSpark(
    {
      src = null,
      alt,
      generating = false,
      aspectRatio = 1,
      prompt,
      cellSize,
      density = 1,
      origin = "center",
      duration = DEFAULT_DURATION_SEC,
      twinkle = 0.85,
      colors,
      crossOrigin = "anonymous",
      seed = 1337,
      onReveal,
      onImageError,
      className = "",
    },
    ref
  ) {
    const prefersReducedMotion = useReducedMotion();

    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const [phase, setPhase] = useState<SparkPhase>("waiting");
    const [replayToken, setReplayToken] = useState<number>(0);
    const [sizeState, setSizeState] = useState<{ width: number; height: number }>(
      { width: 0, height: 0 }
    );
    const [isDark, setIsDark] = useState<boolean>(true);
    const [effectiveCrossOrigin, setEffectiveCrossOrigin] = useState<
      "" | "anonymous" | "use-credentials" | undefined
    >(crossOrigin || undefined);

    // Mutable refs for the RAF loop (zero React re-renders per frame)
    const phaseRef = useRef<SparkPhase>("waiting");
    const isDarkRef = useRef<boolean>(isDark);
    isDarkRef.current = isDark;
    const mountedRef = useRef<boolean>(true);
    const loadIdRef = useRef<number>(0);
    const fieldRef = useRef<SparkField | null>(null);
    const imgDataRef = useRef<ImageData | null>(null);
    const buf32Ref = useRef<Uint32Array | null>(null);
    const loadedImgRef = useRef<HTMLImageElement | null>(null);
    const sampledRgbRef = useRef<Uint8Array | null>(null);
    const isIntersectingRef = useRef<boolean>(true);
    const isHiddenRef = useRef<boolean>(false);

    const simTimeRef = useRef<number>(0);
    const revealElapsedRef = useRef<number>(0);
    const resolveElapsedRef = useRef<number>(0);
    const revealFiredRef = useRef<boolean>(false);

    const onRevealRef = useRef(onReveal);
    const onImageErrorRef = useRef(onImageError);
    onRevealRef.current = onReveal;
    onImageErrorRef.current = onImageError;

    const originRef = useRef(origin);
    originRef.current = origin;

    const setPhaseSynced = useCallback((next: SparkPhase) => {
      phaseRef.current = next;
      if (mountedRef.current) {
        setPhase(next);
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        replay: () => {
          if (!mountedRef.current) return;
          revealFiredRef.current = false;
          revealElapsedRef.current = 0;
          resolveElapsedRef.current = 0;
          setReplayToken((n) => n + 1);
        },
      }),
      []
    );

    // Track mount lifecycle
    useEffect(() => {
      mountedRef.current = true;
      isHiddenRef.current =
        typeof document !== "undefined" ? document.hidden : false;
      return () => {
        mountedRef.current = false;
      };
    }, []);

    // Observe light/dark theme on <html> and prefers-color-scheme
    useEffect(() => {
      if (typeof window === "undefined") return;
      const root = document.documentElement;
      const mq = window.matchMedia("(prefers-color-scheme: dark)");

      const detectDark = () => {
        if (root.classList.contains("dark")) return true;
        if (root.classList.contains("light")) return false;
        return mq.matches;
      };

      setIsDark(detectDark());

      const mo = new MutationObserver(() => {
        if (mountedRef.current) setIsDark(detectDark());
      });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });

      const onMqChange = () => {
        if (mountedRef.current) setIsDark(detectDark());
      };
      mq.addEventListener("change", onMqChange);

      return () => {
        mo.disconnect();
        mq.removeEventListener("change", onMqChange);
      };
    }, []);

    // Observe container dimensions; snap to final state if resized mid-reveal
    useEffect(() => {
      const el = containerRef.current;
      if (!el || typeof ResizeObserver === "undefined") return;

      let prevW = 0;
      let prevH = 0;

      const ro = new ResizeObserver((entries) => {
        if (!mountedRef.current) return;
        const rect = entries[0]?.contentRect;
        if (!rect) return;
        const nextW = Math.round(rect.width);
        const nextH = Math.round(rect.height);
        if (nextW <= 0 || nextH <= 0) return;

        if (
          prevW > 0 &&
          (nextW !== prevW || nextH !== prevH) &&
          (phaseRef.current === "revealing" || phaseRef.current === "resolving")
        ) {
          setPhaseSynced("done");
          if (!revealFiredRef.current) {
            revealFiredRef.current = true;
            onRevealRef.current?.();
          }
        }

        prevW = nextW;
        prevH = nextH;
        setSizeState({ width: nextW, height: nextH });
      });

      ro.observe(el);
      return () => ro.disconnect();
    }, [setPhaseSynced]);

    // Pause RAF loop when offscreen or document.hidden
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      let io: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          (entries) => {
            isIntersectingRef.current = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.05 }
        );
        io.observe(el);
      }

      const onVis = () => {
        isHiddenRef.current = document.hidden;
      };
      document.addEventListener("visibilitychange", onVis);

      return () => {
        io?.disconnect();
        document.removeEventListener("visibilitychange", onVis);
      };
    }, []);

    // Helper to sample loaded image into current field dimensions
    const sampleImageForField = useCallback(
      (img: HTMLImageElement, field: SparkField, dark: boolean): Uint8Array => {
        try {
          const sampleCanvas = document.createElement("canvas");
          const sw = Math.min(256, Math.max(field.cols * 2, 64));
          const sh = Math.min(256, Math.max(field.rows * 2, 64));
          sampleCanvas.width = sw;
          sampleCanvas.height = sh;
          const sCtx = sampleCanvas.getContext("2d", {
            willReadFrequently: true,
          });
          if (!sCtx) throw new Error("2D context unavailable");
          sCtx.drawImage(img, 0, 0, sw, sh);
          const data = sCtx.getImageData(0, 0, sw, sh);
          return averageCells(
            data,
            field.cols * field.cellSize,
            field.rows * field.cellSize,
            field.cellSize
          );
        } catch {
          return createSyntheticColorField(
            field.cols,
            field.rows,
            seed,
            dark
          );
        }
      },
      [seed]
    );

    // Rebuild canvas ImageData & SparkField on dimension/grid config changes
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas || sizeState.width <= 0 || sizeState.height <= 0) return;

      const dpr =
        typeof window !== "undefined"
          ? Math.min(2, Math.max(1, window.devicePixelRatio || 1))
          : 1;
      const { cellCss, cols, rows } = chooseCellSize(
        sizeState.width,
        sizeState.height,
        cellSize
      );

      const cellPx = Math.max(1, Math.round(cellCss * dpr));
      const bufW = cols * cellPx;
      const bufH = rows * cellPx;

      canvas.width = bufW;
      canvas.height = bufH;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        const imgData = ctx.createImageData(bufW, bufH);
        imgDataRef.current = imgData;
        buf32Ref.current = new Uint32Array(imgData.data.buffer);
      }

      const field = createSparkField({
        width: bufW,
        height: bufH,
        cellSize: cellPx,
        seed,
        density,
        twinkle,
        colors,
        isDark,
      });

      if (loadedImgRef.current && phaseRef.current === "revealing") {
        const rgb = sampleImageForField(loadedImgRef.current, field, isDark);
        sampledRgbRef.current = rgb;
        field.setTargets(rgb, originRef.current);
      }

      fieldRef.current = field;
    }, [
      sizeState.width,
      sizeState.height,
      cellSize,
      density,
      seed,
      isDark,
      colors,
      twinkle,
      sampleImageForField,
    ]);

    // Sync theme / colors / twinkle without rebuilding particle field
    useEffect(() => {
      fieldRef.current?.setTheme(isDark, colors);
    }, [isDark, colors]);

    useEffect(() => {
      fieldRef.current?.setTwinkle(twinkle);
    }, [twinkle]);

    // Load src image & transition from waiting -> revealing
    useEffect(() => {
      const currentLoadId = ++loadIdRef.current;
      revealFiredRef.current = false;
      loadedImgRef.current = null;
      sampledRgbRef.current = null;
      revealElapsedRef.current = 0;
      resolveElapsedRef.current = 0;

      if (!src) {
        fieldRef.current?.setTargets(null);
        setPhaseSynced("waiting");
        return;
      }

      const initialCors = crossOrigin || undefined;
      setEffectiveCrossOrigin(initialCors);

      let activeImg: HTMLImageElement | null = null;

      const loadImage = (corsMode: "" | "anonymous" | "use-credentials" | undefined) => {
        const img = new Image();
        activeImg = img;
        if (corsMode) {
          img.crossOrigin = corsMode;
        }

        img.onload = () => {
          if (!mountedRef.current || currentLoadId !== loadIdRef.current) return;
          loadedImgRef.current = img;

          if (prefersReducedMotion) {
            setPhaseSynced("done");
            if (!revealFiredRef.current) {
              revealFiredRef.current = true;
              onRevealRef.current?.();
            }
            return;
          }

          const field = fieldRef.current;
          if (field) {
            const rgb = sampleImageForField(img, field, isDarkRef.current);
            sampledRgbRef.current = rgb;
            field.setTargets(rgb, originRef.current);
          }

          revealElapsedRef.current = 0;
          resolveElapsedRef.current = 0;
          setPhaseSynced("revealing");
        };

        img.onerror = () => {
          if (!mountedRef.current || currentLoadId !== loadIdRef.current) return;
          // If CORS request was rejected by the remote host, retry without crossOrigin
          // so the synthetic color fallback + <img> render still succeed.
          if (corsMode) {
            setEffectiveCrossOrigin(undefined);
            loadImage(undefined);
            return;
          }
          setPhaseSynced("error");
          onImageErrorRef.current?.(new Error(`Failed to load image: ${src}`));
        };

        img.src = src;
      };

      loadImage(initialCors);

      return () => {
        if (activeImg) {
          activeImg.onload = null;
          activeImg.onerror = null;
        }
      };
    }, [
      src,
      crossOrigin,
      replayToken,
      prefersReducedMotion,
      sampleImageForField,
      setPhaseSynced,
    ]);

    // Main requestAnimationFrame loop (stops completely when done or error)
    useEffect(() => {
      if (prefersReducedMotion || phase === "done" || phase === "error") {
        return;
      }

      let rafId = 0;
      let lastNow = performance.now();
      const safeDuration = Math.max(0.4, duration || DEFAULT_DURATION_SEC);

      const tick = (now: number) => {
        if (!mountedRef.current) return;

        const rawDt = (now - lastNow) / 1000;
        lastNow = now;

        const activePhase = phaseRef.current;
        if (activePhase === "done" || activePhase === "error") {
          return;
        }

        // Pause without advancing simulation time when offscreen or tab hidden
        if (!isIntersectingRef.current || isHiddenRef.current) {
          rafId = requestAnimationFrame(tick);
          return;
        }

        const dt = Math.min(MAX_DELTA_SEC, Math.max(0, rawDt));
        simTimeRef.current += dt;
        const t = simTimeRef.current;

        const canvas = canvasRef.current;
        const field = fieldRef.current;
        const imgData = imgDataRef.current;
        const buf32 = buf32Ref.current;
        const ctx = canvas?.getContext("2d");

        if (ctx && field && imgData && buf32) {
          if (activePhase === "waiting") {
            field.stepIdle(dt, t);
            field.draw(buf32, t, 0);
            ctx.putImageData(imgData, 0, 0);
          } else if (activePhase === "revealing") {
            field.stepIdle(dt, t);
            revealElapsedRef.current += dt;
            const pRaw = clamp01(revealElapsedRef.current / safeDuration);
            const p = easeInOutCubic(pRaw);
            field.draw(buf32, t, p);
            ctx.putImageData(imgData, 0, 0);

            if (p >= RESOLVE_START_P) {
              resolveElapsedRef.current = 0;
              setPhaseSynced("resolving");
            }
          } else if (activePhase === "resolving") {
            revealElapsedRef.current += dt;
            resolveElapsedRef.current += dt;
            const pRaw = clamp01(revealElapsedRef.current / safeDuration);
            const p = easeInOutCubic(pRaw);
            field.draw(buf32, t, p);
            ctx.putImageData(imgData, 0, 0);

            if (resolveElapsedRef.current >= RESOLVE_FADE_SEC) {
              setPhaseSynced("done");
              if (!revealFiredRef.current) {
                revealFiredRef.current = true;
                onRevealRef.current?.();
              }
              return;
            }
          }
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, [phase, prefersReducedMotion, duration, setPhaseSynced]);

    const handleRetry = () => {
      revealFiredRef.current = false;
      revealElapsedRef.current = 0;
      resolveElapsedRef.current = 0;
      setReplayToken((n) => n + 1);
    };

    const showImage =
      phase === "resolving" || phase === "done";
    const isBusy =
      phase === "revealing" ||
      phase === "resolving" ||
      (generating && phase !== "done" && phase !== "error");

    const showStatusPill =
      (phase === "waiting" || generating) &&
      phase !== "revealing" &&
      phase !== "resolving" &&
      phase !== "done" &&
      phase !== "error";

    const liveStatus =
      phase === "done"
        ? `Image ready: ${alt}`
        : isBusy || phase === "waiting"
          ? "Generating image"
          : "";

    return (
      <figure
        aria-busy={isBusy}
        className={`w-full text-neutral-950 dark:text-neutral-50 ${className}`}
      >
        <div
          ref={containerRef}
          style={{ aspectRatio: String(aspectRatio) }}
          className="relative w-full overflow-hidden rounded-xl border border-black/10 bg-neutral-100 dark:border-white/10 dark:bg-neutral-950"
        >
          {/* Real sharp image crossfaded in via framer-motion */}
          {src && phase !== "error" && (
            <motion.img
              key={`${src}-${replayToken}-${effectiveCrossOrigin ?? "nocors"}`}
              src={src}
              alt={phase === "done" || phase === "resolving" ? alt : ""}
              crossOrigin={effectiveCrossOrigin}
              initial={false}
              animate={{ opacity: showImage ? 1 : 0 }}
              transition={{
                duration: prefersReducedMotion
                  ? REDUCED_MOTION_FADE_SEC
                  : RESOLVE_FADE_SEC,
                ease: "easeOut",
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          {/* Reduced-motion calm pulse while waiting */}
          {prefersReducedMotion && phase !== "done" && phase !== "error" && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-neutral-950/[0.04] dark:bg-white/[0.05]"
            />
          )}

          {/* Crisp pixelated particle canvas — unmounted when done */}
          {!prefersReducedMotion && phase !== "done" && phase !== "error" && (
            <motion.canvas
              ref={canvasRef}
              aria-hidden="true"
              initial={false}
              animate={{ opacity: phase === "resolving" ? 0 : 1 }}
              transition={{ duration: RESOLVE_FADE_SEC, ease: "easeOut" }}
              style={{ imageRendering: "pixelated" }}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          )}

          {/* 1px bordered status pill ("Generating"), fades out when reveal starts */}
          <motion.div
            initial={false}
            animate={{
              opacity: showStatusPill ? 1 : 0,
              y: showStatusPill ? 0 : -4,
            }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            aria-hidden={!showStatusPill}
            className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/80 px-2.5 py-1 text-[11px] font-medium tracking-wide text-neutral-800 backdrop-blur-md dark:border-white/15 dark:bg-neutral-950/80 dark:text-neutral-200"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-900 dark:bg-white" />
            <span>Generating</span>
          </motion.div>

          {/* Error state */}
          {phase === "error" && (
            <div
              role="alert"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center"
            >
              <p className="text-xs font-medium tracking-wide text-neutral-700 dark:text-neutral-300">
                Could not load generated image
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="rounded-md border border-black/15 bg-white px-3 py-1.5 text-xs font-medium text-neutral-950 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 dark:border-white/15 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800 dark:focus-visible:ring-white"
              >
                Try again
              </button>
            </div>
          )}
        </div>

        {prompt && (
          <figcaption className="mt-2 truncate text-xs text-neutral-600 dark:text-neutral-400">
            {prompt}
          </figcaption>
        )}

        <span className="sr-only" aria-live="polite">
          {liveStatus}
        </span>
      </figure>
    );
  }
);

// ============================================================================
// 3. DEMO (AIImageSparkDemo)
// ============================================================================

const DEMO_SAMPLES = [
  {
    src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=960&q=80",
    alt: "Editorial studio portrait with soft light",
    prompt: "editorial portrait, soft studio light",
  },
  {
    src: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=960&q=80",
    alt: "Vibrant botanical still life painting with rich florals",
    prompt: "oil-painted botanical still life, dramatic chiaroscuro",
  },
  {
    src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=960&q=80",
    alt: "Golden hour alpine valley with mist over pine forest",
    prompt: "golden hour alpine valley, atmospheric mist, 35mm",
  },
] as const;

type OriginPreset = "center" | "top-left" | "random";

export function AIImageSparkDemo({ className = "" }: { className?: string }) {
  const sparkRef = useRef<AIImageSparkHandle | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [sampleIdx, setSampleIdx] = useState<number>(0);
  const [src, setSrc] = useState<string | null>(null);
  const [generating, setGenerating] = useState<boolean>(true);

  const [cellSize, setCellSize] = useState<number>(5);
  const [origin, setOrigin] = useState<OriginPreset>("center");
  const [duration, setDuration] = useState<number>(3.0);
  const [twinkle, setTwinkle] = useState<number>(0.85);

  const triggerGenerate = useCallback((nextIdx: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setGenerating(true);
    setSrc(null);

    timerRef.current = setTimeout(() => {
      setSampleIdx(nextIdx);
      setSrc(DEMO_SAMPLES[nextIdx].src);
      setGenerating(false);
    }, 2400);
  }, []);

  useEffect(() => {
    triggerGenerate(0);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [triggerGenerate]);

  const active = DEMO_SAMPLES[sampleIdx];

  return (
    <div
      className={`mx-auto flex w-full max-w-md flex-col gap-4 p-4 ${className}`}
    >
      <div className="relative">
        <AIImageSpark
          ref={sparkRef}
          src={src}
          alt={active.alt}
          generating={generating}
          aspectRatio={1}
          prompt={active.prompt}
          cellSize={cellSize}
          origin={origin}
          duration={duration}
          twinkle={twinkle}
        />

        {/* Round regenerate icon button */}
        <button
          type="button"
          aria-label="Regenerate image"
          title="Regenerate image"
          onClick={() => triggerGenerate((sampleIdx + 1) % DEMO_SAMPLES.length)}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white/85 text-neutral-900 backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 dark:border-white/15 dark:bg-neutral-950/85 dark:text-neutral-100 dark:hover:bg-neutral-900 dark:focus-visible:ring-white"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 16h5v5" />
          </svg>
        </button>
      </div>

      {/* Docs controls */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-black/10 bg-neutral-50 p-3 text-xs text-neutral-700 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300 sm:grid-cols-5">
        <label className="flex flex-col gap-1">
          <span className="font-medium">Cell {cellSize}px</span>
          <input
            type="range"
            min={4}
            max={6}
            step={1}
            value={cellSize}
            onChange={(e) => setCellSize(Number(e.target.value))}
            className="accent-neutral-950 dark:accent-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-medium">Origin</span>
          <select
            value={origin}
            onChange={(e) => setOrigin(e.target.value as OriginPreset)}
            className="rounded-md border border-black/15 bg-white px-1.5 py-1 text-xs text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 dark:border-white/15 dark:bg-neutral-900 dark:text-white dark:focus-visible:ring-white"
          >
            <option value="center">Center</option>
            <option value="top-left">Top-left</option>
            <option value="random">Random</option>
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-medium">{duration.toFixed(1)}s</span>
          <input
            type="range"
            min={1.0}
            max={5.0}
            step={0.2}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="accent-neutral-950 dark:accent-white"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-medium">Twinkle {Math.round(twinkle * 100)}%</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={twinkle}
            onChange={(e) => setTwinkle(Number(e.target.value))}
            className="accent-neutral-950 dark:accent-white"
          />
        </label>

        <div className="col-span-2 flex items-end sm:col-span-1">
          <button
            type="button"
            disabled={!src}
            onClick={() => sparkRef.current?.replay()}
            className="w-full rounded-md border border-black/15 bg-white px-2.5 py-1 text-xs font-medium text-neutral-950 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 dark:border-white/15 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800 dark:focus-visible:ring-white"
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  );
}
