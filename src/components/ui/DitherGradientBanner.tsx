"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export interface DitherGradientBannerProps {
  /** Accent palette for the dithered horizon. Default: "rose" */
  palette?: "rose" | "mono" | "amber";
  /** Cell size in pixels. Default: 4 */
  cellSize?: number;
  /** Banner heading text. Default: "Ordered Dither Horizon" */
  title?: string;
  /** Short subtitle text. */
  subtitle?: string;
  className?: string;
}

const PALETTES = {
  rose: { light: "#f43f5e", dark: "#fb7185" },
  mono: { light: "#18181b", dark: "#e4e4e7" },
  amber: { light: "#d97706", dark: "#fbbf24" },
} as const;

export function DitherGradientBanner({
  palette = "rose",
  cellSize = 4,
  title = "Ordered Dither Horizon",
  subtitle = "Lightweight Canvas 2D band using a 4×4 Bayer threshold matrix.",
  className,
}: DitherGradientBannerProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = isDark ? PALETTES[palette].dark : PALETTES[palette].light;

      const step = Math.max(2, cellSize);
      const cols = Math.ceil(w / step);
      const rows = Math.ceil(h / step);

      for (let y = 0; y < rows; y++) {
        const ny = y / rows;
        for (let x = 0; x < cols; x++) {
          const nx = x / cols;
          const ridge = Math.sin(nx * 6 + t) * 0.08 + Math.cos(nx * 3.1 - t * 0.6) * 0.05;
          const gradient = Math.max(0, Math.min(1, (ny - 0.18 + ridge) * 1.15));
          const threshold = BAYER_4X4[y % 4][x % 4] / 16;

          if (gradient > threshold) {
            ctx.fillRect(x * step, y * step, step, step);
          }
        }
      }

      if (!shouldReduceMotion) {
        t += 0.018;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [cellSize, palette, shouldReduceMotion]);

  return (
    <div
      className={cn(
        "relative flex h-56 w-full max-w-2xl flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#0b0b0d]",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 dark:opacity-45"
      />
      <div className="relative z-10 max-w-md space-y-1.5">
        <h3 className="text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
          {title}
        </h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">{subtitle}</p>
      </div>
    </div>
  );
}

export default DitherGradientBanner;
