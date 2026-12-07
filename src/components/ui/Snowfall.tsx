"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface SnowfallProps {
  /** Total number of snowflakes. Default: `140` */
  flakeCount?: number;
  /** Fall speed multiplier. Default: `1` */
  speed?: number;
  /** Horizontal wind drift (`-2` to `2`). Default: `0.3` */
  wind?: number;
  /** Maximum snowflake radius in pixels. Default: `2.2` */
  maxSize?: number;
  /** Render with a transparent background instead of solid black. Default: `false` */
  transparent?: boolean;
  /** Render the accumulated snow ground layer along the bottom edge. Default: `true` */
  showGround?: boolean;
  /** Base height of the snow ground drift in pixels. Default: `44` */
  groundHeight?: number;
  /** Optional foreground content */
  children?: React.ReactNode;
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  depth: number; // 0.2 to 1.0
  phase: number;
  swayAmp: number;
}

function getGroundSurfaceY(
  x: number,
  width: number,
  height: number,
  groundHeight: number
): number {
  const norm = width > 0 ? x / width : 0;
  const wave =
    Math.sin(norm * Math.PI * 2.2 + 0.4) * (groundHeight * 0.22) +
    Math.sin(norm * Math.PI * 4.5 + 1.8) * (groundHeight * 0.1);
  return height - groundHeight + wave;
}

function drawSnowGround(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundHeight: number
) {
  if (groundHeight <= 0) return;

  // Back subtle drift
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width; x += 12) {
    const norm = width > 0 ? x / width : 0;
    const y =
      height -
      groundHeight * 1.18 +
      Math.sin(norm * Math.PI * 2 + 2.1) * (groundHeight * 0.26) +
      Math.cos(norm * Math.PI * 3.7) * (groundHeight * 0.1);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.fill();

  // Mid soft drift
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width; x += 12) {
    const norm = width > 0 ? x / width : 0;
    const y =
      height -
      groundHeight * 0.95 +
      Math.sin(norm * Math.PI * 2.6 + 1.1) * (groundHeight * 0.2) +
      Math.sin(norm * Math.PI * 5.1) * (groundHeight * 0.08);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
  ctx.fill();

  // Foreground snow ground
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width; x += 8) {
    const y = getGroundSurfaceY(x, width, height, groundHeight);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, height - groundHeight * 1.3, 0, height);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
  grad.addColorStop(0.55, "rgba(244, 244, 245, 0.92)");
  grad.addColorStop(1, "rgba(212, 212, 216, 0.88)");
  ctx.fillStyle = grad;
  ctx.fill();
}

export function Snowfall({
  flakeCount = 140,
  speed = 1,
  wind = 0.3,
  maxSize = 2.2,
  transparent = false,
  showGround = true,
  groundHeight = 44,
  children,
  className,
}: SnowfallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let width = container.clientWidth || 600;
    let height = container.clientHeight || 360;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth || 600;
      height = container.clientHeight || 360;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    const flakes: Flake[] = Array.from({ length: flakeCount }, () => {
      const depth = 0.2 + Math.random() * 0.8;
      const minR = 0.45;
      const safeMax = Math.max(minR + 0.2, maxSize);
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: minR + depth * (safeMax - minR),
        depth,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 8 + Math.random() * 14,
      };
    });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncCanvasSize())
        : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", syncCanvasSize, { passive: true });

    let last = performance.now();

    const renderFrame = (now: number, animate: boolean) => {
      const dt = animate ? Math.min(0.05, (now - last) / 1000) : 0;
      const t = now * 0.001;
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (animate) {
          const vy = (20 + f.depth * 56) * speed;
          const vx =
            wind * 24 * f.depth +
            Math.sin(t * 1.4 + f.phase) * f.swayAmp * f.depth;

          f.y += vy * dt;
          f.x += vx * dt;

          const resetY = showGround
            ? getGroundSurfaceY(f.x, width, height, groundHeight) + 2
            : height + f.r;

          if (f.y > resetY) {
            f.y = -f.r * 2;
            f.x = Math.random() * width;
          }
          if (f.x > width + f.r) f.x = -f.r;
          if (f.x < -f.r) f.x = width + f.r;
        }

        const alpha = 0.25 + f.depth * 0.7;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      if (showGround) {
        drawSnowGround(ctx, width, height, groundHeight);
      }
    };

    if (reduceMotion) {
      renderFrame(performance.now(), false);
    } else {
      const loop = (now: number) => {
        renderFrame(now, true);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [flakeCount, speed, wind, maxSize, showGround, groundHeight]);

  return (
    <div
      ref={containerRef}
      data-fullscreen-scroll
      className={cn(
        "relative min-h-[360px] w-full overflow-hidden rounded-3xl",
        transparent
          ? "bg-transparent"
          : "border border-neutral-800 bg-black shadow-sm",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {children ? (
        <div className="relative z-10">{children}</div>
      ) : null}
    </div>
  );
}

export default Snowfall;
