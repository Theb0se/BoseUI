"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type GrainWavePreset =
  | "obsidian"
  | "amber"
  | "ocean"
  | "rose"
  | "aurora"
  | "paper";

export interface GrainWaveBackgroundProps {
  /** Color palette preset. Default: "obsidian" */
  preset?: GrainWavePreset;
  /** Custom 4-color palette [background, waveA, waveB, highlight]. Overrides preset. */
  colors?: [string, string, string, string];
  /** Animation speed multiplier. Default: 1 */
  speed?: number;
  /** Film grain opacity (0 to 0.35). Default: 0.14 */
  grainOpacity?: number;
  /** Number of flowing silk wave layers (3–8). Default: 5 */
  waveCount?: number;
  /** Subtle pointer parallax distortion. Default: true */
  interactive?: boolean;
  /** Optional content rendered above the animated background. */
  children?: React.ReactNode;
  className?: string;
}

const PRESETS: Record<GrainWavePreset, [string, string, string, string]> = {
  obsidian: ["#09090b", "#18181b", "#27272a", "#52525b"],
  amber: ["#0c0a09", "#292018", "#785a2d", "#c8a96a"],
  ocean: ["#040b14", "#0c2340", "#1d4e89", "#60a5fa"],
  rose: ["#0d070a", "#3b1122", "#881337", "#fb7185"],
  aurora: ["#050d0c", "#0f3d36", "#1e6f63", "#5eead4"],
  paper: ["#fafafa", "#f4f4f5", "#e4e4e7", "#d4d4d8"],
};

export function GrainWaveBackground({
  preset = "obsidian",
  colors,
  speed = 1,
  grainOpacity = 0.14,
  waveCount = 5,
  interactive = true,
  children,
  className,
}: GrainWaveBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  const palette = colors ?? PRESETS[preset] ?? PRESETS.obsidian;
  const clampedWaves = Math.max(3, Math.min(8, Math.round(waveCount)));
  const clampedGrain = Math.max(0, Math.min(0.35, grainOpacity));

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let isVisible = true;

    // Pre-generate a tileable analog noise grain canvas once for fast compositing
    const grainSize = 180;
    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = grainSize;
    grainCanvas.height = grainSize;
    const gCtx = grainCanvas.getContext("2d");
    let grainPattern: CanvasPattern | null = null;

    if (gCtx) {
      const img = gCtx.createImageData(grainSize, grainSize);
      const data = img.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      gCtx.putImageData(img, 0, 0);
      grainPattern = ctx.createPattern(grainCanvas, "repeat");
    }

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const drawFrame = (timeSec: number) => {
      const [bg, c1, c2, c3] = palette;
      const p = pointerRef.current;

      // Smooth pointer easing
      p.x += (p.tx - p.x) * 0.04;
      p.y += (p.ty - p.y) * 0.04;

      // Base background
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Flowing silk radial sheen drifting softly
      const sheenX = width * (0.25 + 0.5 * (0.5 + 0.45 * Math.sin(timeSec * 0.28)));
      const sheenY = height * (0.2 + 0.4 * (0.5 + 0.4 * Math.cos(timeSec * 0.22)));
      const sheen = ctx.createRadialGradient(
        sheenX,
        sheenY,
        0,
        sheenX,
        sheenY,
        Math.max(width, height) * 0.72
      );
      sheen.addColorStop(0, `${c3}44`);
      sheen.addColorStop(0.45, `${c2}22`);
      sheen.addColorStop(1, "transparent");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, width, height);

      // Layered flowing silk wave ribbons
      const step = Math.max(12, Math.floor(width / 72));
      for (let w = 0; w < clampedWaves; w++) {
        const ratio = w / (clampedWaves - 1);
        const baseY = height * (0.28 + ratio * 0.52);
        const amp = height * (0.08 + (1 - ratio) * 0.06);
        const freq = 0.0022 + w * 0.00055;
        const phase = timeSec * (0.38 + w * 0.09) + w * 1.4;
        const parallaxOffset = interactive ? (p.y - 0.5) * 32 * (ratio - 0.3) : 0;

        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let x = 0; x <= width + step; x += step) {
          const pxShift = interactive ? (x / width - p.x) * 2.2 : 0;
          const wave1 = Math.sin(x * freq + phase + pxShift * 0.4) * amp;
          const wave2 = Math.cos(x * freq * 1.9 - phase * 0.65) * (amp * 0.42);
          const wave3 = Math.sin(x * freq * 0.55 + timeSec * 0.2 + w) * (amp * 0.3);
          const y = baseY + wave1 + wave2 + wave3 + parallaxOffset;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, baseY - amp * 1.4, width, height);
        if (w % 3 === 0) {
          grad.addColorStop(0, `${c3}36`);
          grad.addColorStop(0.5, `${c2}58`);
          grad.addColorStop(1, `${c1}cc`);
        } else if (w % 3 === 1) {
          grad.addColorStop(0, `${c2}4a`);
          grad.addColorStop(0.6, `${c1}88`);
          grad.addColorStop(1, `${bg}ee`);
        } else {
          grad.addColorStop(0, `${c3}28`);
          grad.addColorStop(0.55, `${c1}70`);
          grad.addColorStop(1, `${bg}f2`);
        }

        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp hairline silk ridge highlight
        ctx.strokeStyle = `${c3}${Math.round((0.18 - ratio * 0.08) * 255)
          .toString(16)
          .padStart(2, "0")}`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Film grain overlay with subtle frame jitter
      if (grainPattern && clampedGrain > 0) {
        const jx = reducedMotion ? 0 : Math.floor((timeSec * 24) % grainSize);
        const jy = reducedMotion ? 0 : Math.floor((timeSec * 19) % grainSize);
        ctx.save();
        ctx.globalAlpha = clampedGrain;
        ctx.globalCompositeOperation = preset === "paper" ? "multiply" : "overlay";
        ctx.translate(-jx, -jy);
        ctx.fillStyle = grainPattern;
        ctx.fillRect(jx, jy, width + grainSize, height + grainSize);
        ctx.restore();
      }
    };

    const startTime = performance.now();

    const loop = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      const elapsed = ((now - startTime) / 1000) * speed;
      drawFrame(elapsed);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    };

    // Draw first frame immediately (also covers reduced motion)
    drawFrame(0);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion || !isVisible) {
        drawFrame(0);
      }
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !reducedMotion && rafId === null) {
          rafId = requestAnimationFrame(loop);
        }
      },
      { threshold: 0 }
    );
    io.observe(container);

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.tx = (e.clientX - rect.left) / rect.width;
      pointerRef.current.ty = (e.clientY - rect.top) / rect.height;
    };

    const handlePointerLeave = () => {
      pointerRef.current.tx = 0.5;
      pointerRef.current.ty = 0.5;
    };

    if (interactive && !reducedMotion) {
      container.addEventListener("pointermove", handlePointerMove);
      container.addEventListener("pointerleave", handlePointerLeave);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [palette, speed, clampedGrain, clampedWaves, interactive, preset]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex min-h-[320px] w-full items-center justify-center overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-white/[0.08]",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {children ? (
        <div className="relative z-10 w-full">{children}</div>
      ) : (
        <div className="relative z-10 px-6 text-center">
          <p className="font-sans text-lg font-medium tracking-tight text-white/95 drop-shadow-sm">
            {preset === "paper" ? (
              <span className="text-neutral-900">Grain Wave</span>
            ) : (
              "Grain Wave"
            )}
          </p>
          <p
            className={cn(
              "mt-1 font-mono text-[11px]",
              preset === "paper" ? "text-neutral-500" : "text-white/55"
            )}
          >
            Canvas 2D silk ribbons · analog film grain
          </p>
        </div>
      )}
    </div>
  );
}

export default GrainWaveBackground;
