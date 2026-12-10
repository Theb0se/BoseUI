"use client";

import React, { useEffect, useId, useRef, type ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export type SilkSpeed = "still" | "slow" | "medium";

export interface SilkBackgroundProps extends ComponentPropsWithRef<"div"> {
  /** Still draws one frame and stops. Reduced motion always holds still. */
  speed?: SilkSpeed;
  /** Adds a fine SVG film grain overlay over the rendered silk. */
  grain?: boolean;
  /** Four-stop palette [deep, mid, accent, highlight] in any valid CSS color format. */
  colors?: [string, string, string, string];
  /** Optional foreground content rendered above the WebGL silk canvas. */
  children?: React.ReactNode;
  /** Additional Tailwind CSS classes for the root container. */
  className?: string;
}

const RATE: Record<SilkSpeed, number> = {
  still: 0,
  slow: 0.05,
  medium: 0.11,
};

const DEFAULT_COLORS: [string, string, string, string] = [
  "#070709",
  "#18181b",
  "#52525b",
  "#e4e4e7",
];

const TOKEN_NAMES = [
  "--silk-hue-deep",
  "--silk-hue-800",
  "--silk-accent",
  "--silk-hue-200",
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
uniform vec3 u_c0, u_c1, u_c2, u_c3;

// Ordered per-pixel dither so long tonal gradients never band.
float dither() {
  return (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 q = (uv * 2.0 - 1.0) * vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  float t = u_time;

  for (int i = 0; i < 4; i++) {
    float f = float(i);
    q += 0.32 * vec2(
      sin(q.y * 1.6 + t * 1.2 + f),
      cos(q.x * 1.4 - t * 1.0 + f * 1.7)
    );
  }

  float fold = smoothstep(0.1, 0.95, 0.5 + 0.5 * sin(q.x * 1.15 + q.y * 0.85 + t * 1.6));
  float light = smoothstep(-0.25, 1.15, uv.y * 0.65 + uv.x * 0.35);

  vec3 col = mix(u_c0, u_c1, fold * 0.9);
  col = mix(col, u_c2, pow(fold, 3.0) * light * 0.85);
  col = mix(col, u_c3, pow(fold, 9.0) * light * 0.45);
  col *= mix(0.5, 1.0, light);

  gl_FragColor = vec4(col + dither(), 1.0);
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

function SilkGrain({ id }: { id: string }) {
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
 * Molten WebGL silk background with upper-right lighting, ordered dithering,
 * smooth color transitions, and automatic off-screen / reduced-motion pausing.
 */
export function SilkBackground({
  speed = "slow",
  grain = true,
  colors,
  className,
  children,
  style,
  ...rest
}: SilkBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef(colors);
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

    let time = 7.3;
    let last = performance.now();
    let visible = true;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(el.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(el.clientHeight * dpr));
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
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {grain && <SilkGrain id={`silk-grain-${grainId}`} />}
      <div className="relative z-10 flex h-full min-h-[360px] w-full flex-col items-center justify-center p-8 text-center text-white">
        {children ?? (
          <div className="max-w-md space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">
              Release 2.4
            </p>
            <h3 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Crafted for teams that ship.
            </h3>
            <p className="text-xs leading-relaxed text-white/65 sm:text-sm">
              A focused workspace where design, engineering, and docs stay in
              sync without the noise.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
