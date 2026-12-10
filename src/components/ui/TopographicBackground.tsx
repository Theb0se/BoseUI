"use client";

import React, { useEffect, useRef, type ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export type TopographicSpeed = "still" | "slow" | "medium";

export interface TopographicBackgroundProps extends ComponentPropsWithRef<"div"> {
  /** Drift velocity of the elevation field. Reduced motion always holds still. */
  speed?: TopographicSpeed;
  /** Number of iso-contour elevation bands (4 to 14). */
  levels?: number;
  /** Stroke color for contour lines. */
  lineColor?: string;
  /** Background fill color behind the contour lines. */
  backgroundColor?: string;
  /** Optional foreground content rendered above the canvas. */
  children?: React.ReactNode;
  /** Additional Tailwind CSS classes for the root container. */
  className?: string;
}

const SPEED_RATE: Record<TopographicSpeed, number> = {
  still: 0,
  slow: 0.14,
  medium: 0.32,
};

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fieldValue(x: number, y: number, t: number): number {
  let v = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < 3; i++) {
    v += amp * smoothNoise(x * freq + t * (i + 1) * 0.25, y * freq - t * 0.18);
    freq *= 1.95;
    amp *= 0.5;
  }
  return v;
}

/**
 * Animated topographic elevation contour background with pointer deflection,
 * off-screen pausing, and prefers-reduced-motion support.
 */
export function TopographicBackground({
  speed = "slow",
  levels = 9,
  lineColor = "rgba(255, 255, 255, 0.16)",
  backgroundColor = "#08080a",
  children,
  className,
  style,
  ...rest
}: TopographicBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rate = reduced ? 0 : (SPEED_RATE[speed] ?? SPEED_RATE.slow);
    const bandCount = Math.min(14, Math.max(4, Math.round(levels)));

    let width = 1;
    let height = 1;
    let dpr = 1;
    let visible = true;
    let frame = 0;
    let time = 1.4;
    let last = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt * rate;

      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;

      const step = 12;
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const grid = new Float32Array(cols * rows);

      const px = pointerRef.current.x * width;
      const py = pointerRef.current.y * height;

      for (let r = 0; r < rows; r++) {
        const y = r * step;
        for (let c = 0; c < cols; c++) {
          const x = c * step;
          let val = fieldValue(x * 0.0042, y * 0.0042, time);
          if (pointerRef.current.active) {
            const dx = x - px;
            const dy = y - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < 22500) {
              val += (1 - distSq / 22500) * 0.14;
            }
          }
          grid[r * cols + c] = val;
        }
      }

      const lerp = (a: number, b: number, tVal: number) => a + (b - a) * tVal;

      for (let lvl = 1; lvl < bandCount; lvl++) {
        const threshold = 0.22 + (lvl / bandCount) * 0.62;
        ctx.beginPath();

        for (let r = 0; r < rows - 1; r++) {
          const y0 = r * step;
          const y1 = y0 + step;
          for (let c = 0; c < cols - 1; c++) {
            const x0 = c * step;
            const x1 = x0 + step;

            const v0 = grid[r * cols + c];
            const v1 = grid[r * cols + c + 1];
            const v2 = grid[(r + 1) * cols + c + 1];
            const v3 = grid[(r + 1) * cols + c];

            const mask =
              (v0 > threshold ? 8 : 0) |
              (v1 > threshold ? 4 : 0) |
              (v2 > threshold ? 2 : 0) |
              (v3 > threshold ? 1 : 0);

            if (mask === 0 || mask === 15) continue;

            const top = [lerp(x0, x1, (threshold - v0) / (v1 - v0 || 1e-5)), y0];
            const right = [x1, lerp(y0, y1, (threshold - v1) / (v2 - v1 || 1e-5))];
            const bottom = [lerp(x0, x1, (threshold - v3) / (v2 - v3 || 1e-5)), y1];
            const left = [x0, lerp(y0, y1, (threshold - v0) / (v3 - v0 || 1e-5))];

            const seg = (pA: number[], pB: number[]) => {
              ctx.moveTo(pA[0], pA[1]);
              ctx.lineTo(pB[0], pB[1]);
            };

            switch (mask) {
              case 1:
              case 14:
                seg(left, bottom);
                break;
              case 2:
              case 13:
                seg(bottom, right);
                break;
              case 3:
              case 12:
                seg(left, right);
                break;
              case 4:
              case 11:
                seg(top, right);
                break;
              case 5:
                seg(left, top);
                seg(bottom, right);
                break;
              case 6:
              case 9:
                seg(top, bottom);
                break;
              case 7:
              case 8:
                seg(left, top);
                break;
              case 10:
                seg(left, bottom);
                seg(top, right);
                break;
            }
          }
        }
        ctx.stroke();
      }

      if (visible && !document.hidden && rate > 0) {
        frame = requestAnimationFrame(drawFrame);
      } else {
        frame = 0;
      }
    };

    const wake = () => {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(drawFrame);
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            wake();
          })
        : null;
    resizeObserver?.observe(host);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? true;
            if (visible) wake();
          })
        : null;
    intersectionObserver?.observe(host);

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        active: true,
      };
      if (rate === 0) wake();
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
      if (rate === 0) wake();
    };

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", wake);

    resize();
    wake();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [speed, levels, lineColor]);

  return (
    <div
      {...rest}
      ref={hostRef}
      style={{ backgroundColor, ...style }}
      className={cn(
        "relative isolate min-h-[360px] w-full overflow-hidden rounded-2xl",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 flex h-full min-h-[360px] w-full flex-col items-center justify-center p-8 text-center text-white">
        {children ?? (
          <div className="max-w-md space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/55">
              Elevation 2,400m
            </p>
            <h3 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Mapped in real time.
            </h3>
            <p className="text-xs leading-relaxed text-white/65 sm:text-sm">
              Move across the surface to subtly bend the surrounding contour lines.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
