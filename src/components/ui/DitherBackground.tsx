"use client";

import React, { useEffect, useId, useRef, type ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export type DitherSpeed = "still" | "slow" | "medium";

export interface DitherBackgroundProps extends ComponentPropsWithRef<"div"> {
  /** Still draws one frame and stops. Reduced motion always holds still. */
  speed?: DitherSpeed;
  /** Adds a fine SVG film grain overlay over the dithered tones. */
  grain?: boolean;
  /** Pixel size of each ordered dither cell in CSS pixels (1 to 12). */
  cellSize?: number;
  /** Four-stop flat tonal palette [deep, dark, accent, highlight] in any valid CSS color format. */
  colors?: [string, string, string, string];
  /** Optional foreground content rendered above the WebGL dither canvas. */
  children?: React.ReactNode;
  /** Additional Tailwind CSS classes for the root container. */
  className?: string;
}

const RATE: Record<DitherSpeed, number> = {
  still: 0,
  slow: 0.03,
  medium: 0.07,
};

const DEFAULT_COLORS: [string, string, string, string] = [
  "#070709",
  "#18181b",
  "#52525b",
  "#e4e4e7",
];

const TOKEN_NAMES = [
  "--dither-hue-deep",
  "--dither-hue-900",
  "--dither-accent",
  "--dither-hue-300",
] as const;

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_cell;
uniform vec3 u_c0, u_c1, u_c2, u_c3;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 s = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), s.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), s.x),
    s.y
  );
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Ordered 8x8 Bayer threshold built from 2x2 recursion without bit operations.
float bayer2(vec2 a) {
  a = floor(a);
  return fract(dot(a, vec2(0.5, a.y * 0.75)));
}
float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}
float bayer8(vec2 a) {
  return bayer4(0.5 * a) * 0.25 + bayer2(a);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / u_cell);
  vec2 uv = (cell + 0.5) * u_cell / u_res;
  vec2 p = (uv * 2.0 - 1.0) * vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  float t = u_time * 0.3;

  // Light falls from the top with a slow FBM warp while the dither grid stays locked.
  float w = fbm(p * 0.8 + vec2(t * 0.35, -t * 0.25));
  float light = uv.y * 0.85 + (w - 0.5) * 0.9 + 0.12 * sin(p.x * 1.3 + t * 1.4) + 0.05;
  float v = clamp(light, 0.0, 0.999) * 3.0;
  float level = floor(v + bayer8(cell));

  vec3 col = u_c0;
  if (level >= 1.0) col = u_c1;
  if (level >= 2.0) col = u_c2;
  if (level >= 3.0) col = u_c3;

  gl_FragColor = vec4(col, 1.0);
}
`;

/** Resolves any CSS color string (hex, rgb, hsl, oklch, CSS var) to normalized sRGB triples. */
function resolveColors(
  el: Element,
  explicit?: [string, string, string, string]
): number[][] {
  if (typeof document === "undefined") {
    return [
      [0.03, 0.03, 0.04],
      [0.09, 0.09, 0.11],
      [0.32, 0.32, 0.36],
      [0.89, 0.89, 0.91],
    ];
  }

  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  const style = getComputedStyle(el);

  return TOKEN_NAMES.map((token, idx) => {
    if (!ctx) return [0, 0, 0];
    const tokenVal = style.getPropertyValue(token).trim();
    const cssColor = explicit?.[idx] || tokenVal || DEFAULT_COLORS[idx];
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000000";
    ctx.fillStyle = cssColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255];
  });
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function DitherGrain({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14] mix-blend-overlay"
    >
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={3}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

/**
 * Four-tone WebGL Bayer-dithered background where only the FBM light field drifts
 * while the ordered dither grid remains stationary and crisp.
 */
export function DitherBackground({
  speed = "slow",
  grain = false,
  cellSize = 3,
  colors,
  className,
  children,
  style,
  ...rest
}: DitherBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef(colors);
  const cellSizeRef = useRef(Math.min(12, Math.max(1, cellSize)));
  const targetRef = useRef<number[][] | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const grainId = useId();

  useEffect(() => {
    colorsRef.current = colors;
    if (hostRef.current) {
      targetRef.current = resolveColors(hostRef.current, colors);
      wakeRef.current?.();
    }
  }, [colors]);

  useEffect(() => {
    cellSizeRef.current = Math.min(12, Math.max(1, cellSize));
    wakeRef.current?.();
  }, [cellSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const el = hostRef.current;
    if (!canvas || !el) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        antialias: false,
        premultipliedAlpha: false,
      });
    } catch {
      gl = null;
    }
    if (!gl) return;

    const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      return;
    }

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uCell = gl.getUniformLocation(program, "u_cell");
    const uColors = [
      gl.getUniformLocation(program, "u_c0"),
      gl.getUniformLocation(program, "u_c1"),
      gl.getUniformLocation(program, "u_c2"),
      gl.getUniformLocation(program, "u_c3"),
    ];

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rate = reduced ? 0 : (RATE[speed] ?? RATE.slow);

    let current = resolveColors(el, colorsRef.current);
    targetRef.current = current;

    let time = 4.0;
    let last = performance.now();
    let visible = true;
    let frame = 0;

    const resize = () => {
      // Keep 1:1 CSS pixel mapping so each Bayer cell stays crisp on the screen grid.
      canvas.width = Math.max(1, Math.round(el.clientWidth));
      canvas.height = Math.max(1, Math.round(el.clientHeight));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt * rate * 10;

      const target = targetRef.current ?? current;
      const k = reduced ? 1 : 1 - Math.pow(0.001, dt);
      current = current.map((c, i) =>
        c.map((v, j) => v + ((target[i]?.[j] ?? v) - v) * k)
      );

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uCell, cellSizeRef.current);
      uColors.forEach((loc, i) => {
        if (loc) gl.uniform3fv(loc, current[i] ?? [0, 0, 0]);
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const settling = current.some((c, i) =>
        c.some((v, j) => Math.abs(v - (target[i]?.[j] ?? v)) > 0.002)
      );
      if (visible && !document.hidden && (rate > 0 || settling)) {
        frame = requestAnimationFrame(draw);
      } else {
        frame = 0;
      }
    };

    const wake = () => {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    wakeRef.current = wake;

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            wake();
          })
        : null;
    resizeObserver?.observe(el);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? true;
            if (visible) wake();
          })
        : null;
    intersectionObserver?.observe(el);

    const mutationObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            targetRef.current = resolveColors(el, colorsRef.current);
            wake();
          })
        : null;
    mutationObserver?.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    mutationObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    document.addEventListener("visibilitychange", wake);
    resize();
    wake();

    return () => {
      wakeRef.current = null;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      mutationObserver?.disconnect();
      document.removeEventListener("visibilitychange", wake);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
    };
  }, [speed]);

  const fallbackBg = colors?.[0] ?? DEFAULT_COLORS[0];

  return (
    <div
      {...rest}
      ref={hostRef}
      style={{ backgroundColor: fallbackBg, ...style }}
      className={cn(
        "relative isolate min-h-[360px] w-full overflow-hidden rounded-2xl",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated]"
      />
      {grain && <DitherGrain id={`dither-grain-${grainId}`} />}
      <div className="relative z-10 flex h-full min-h-[360px] w-full flex-col items-center justify-center p-8 text-center text-white">
        {children ?? (
          <div className="max-w-md space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">
              Ordered 8×8 Bayer
            </p>
            <h3 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Dither Background
            </h3>
            <p className="text-xs leading-relaxed text-white/65 sm:text-sm">
              Four flat tonal stops blended by a stationary ordered dither grid
              while the light field drifts beneath.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
