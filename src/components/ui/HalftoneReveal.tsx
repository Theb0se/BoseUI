"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface HalftoneRevealProps {
  /** Image URL sampled into halftone dots. */
  src?: string;
  /** Accessible description for the image. */
  alt?: string;
  /** Grid spacing between halftone dots in CSS pixels (6 to 18). */
  dotSpacing?: number;
  /** Dot ink color. */
  dotColor?: string;
  /** Canvas background color. */
  backgroundColor?: string;
  /** Additional Tailwind CSS classes for the container. */
  className?: string;
}

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80";

/**
 * Monochrome halftone dot screen reveal that scales dot radii by image luminance
 * and ripples outward from the pointer.
 */
export function HalftoneReveal({
  src = DEFAULT_IMAGE,
  alt = "Editorial studio portrait rendered as halftone dots",
  dotSpacing = 10,
  dotColor = "#fafafa",
  backgroundColor = "#09090b",
  className,
}: HalftoneRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1,
    y: -1,
    active: false,
  });
  const [revealKey, setRevealKey] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const spacing = Math.min(18, Math.max(6, Math.round(dotSpacing)));
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 1;
    let height = 1;
    let cols = 1;
    let rows = 1;
    let luma = new Float32Array(0);
    let frame = 0;
    let startTime = performance.now();

    const buildFallbackLuma = () => {
      luma = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = (c / Math.max(1, cols - 1)) * 2 - 1;
          const ny = (r / Math.max(1, rows - 1)) * 2 - 1;
          const dist = Math.sqrt(nx * nx + ny * ny);
          luma[r * cols + c] = Math.max(0.08, Math.min(1, 1 - dist * 0.72));
        }
      }
    };

    const sampleImage = (img: HTMLImageElement) => {
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) {
        buildFallbackLuma();
        return;
      }

      try {
        octx.drawImage(img, 0, 0, cols, rows);
        const data = octx.getImageData(0, 0, cols, rows).data;
        luma = new Float32Array(cols * rows);
        for (let i = 0; i < cols * rows; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          luma[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        }
      } catch {
        buildFallbackLuma();
      }
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    let loadedImg: HTMLImageElement | null = null;
    img.onload = () => {
      loadedImg = img;
      sampleImage(img);
      startTime = performance.now();
      wake();
    };
    img.onerror = () => {
      buildFallbackLuma();
      wake();
    };
    img.src = src;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(1, Math.floor(width / spacing));
      rows = Math.max(1, Math.floor(height / spacing));
      if (loadedImg) sampleImage(loadedImg);
      else buildFallbackLuma();
    };

    const draw = (now: number) => {
      const elapsed = reduced ? 2 : (now - startTime) / 1000;
      const progress = Math.min(1, elapsed / 1.1);

      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = dotColor;

      const offsetX = (width - (cols - 1) * spacing) * 0.5;
      const offsetY = (height - (rows - 1) * spacing) * 0.5;
      const maxR = spacing * 0.48;

      for (let r = 0; r < rows; r++) {
        const cy = offsetY + r * spacing;
        for (let c = 0; c < cols; c++) {
          const cx = offsetX + c * spacing;
          const diag = (c / cols + r / rows) * 0.5;
          const cellReveal = reduced
            ? 1
            : Math.max(0, Math.min(1, (progress * 1.35 - diag * 0.55) * 2.2));

          let boost = 1;
          if (pointerRef.current.active && !reduced) {
            const dx = cx - pointerRef.current.x;
            const dy = cy - pointerRef.current.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 90) {
              boost = 1 + (1 - d / 90) * 0.45;
            }
          }

          const lum = luma[r * cols + c] ?? 0.2;
          const radius = maxR * lum * cellReveal * boost;
          if (radius > 0.35) {
            ctx.beginPath();
            ctx.arc(cx, cy, Math.min(maxR * 1.15, radius), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!reduced && (progress < 1 || pointerRef.current.active)) {
        frame = requestAnimationFrame(draw);
      } else {
        frame = 0;
      }
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            wake();
          })
        : null;
    resizeObserver?.observe(container);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
      wake();
    };
    const onLeave = () => {
      pointerRef.current.active = false;
      wake();
    };

    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);

    resize();
    wake();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
    };
  }, [src, dotSpacing, dotColor, backgroundColor, revealKey]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl border border-black/10 dark:border-white/10",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="block h-full w-full"
      />
      <button
        type="button"
        onClick={() => setRevealKey((k) => k + 1)}
        aria-label="Replay halftone reveal"
        title="Replay reveal"
        className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white/85 backdrop-blur-md transition-colors hover:bg-black/85 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
