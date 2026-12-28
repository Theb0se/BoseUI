"use client";

import React, {
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ParticleIcon {
  /** SVG path data. Join several paths into one string. */
  path: string;
  /** What the icon means, read by screen readers. */
  label: string;
  /** Side of the square the path was drawn in. Default: 24 */
  viewBox?: number;
  /** Line width in viewBox units. Leave it out to fill the path. */
  strokeWidth?: number;
}

/** A word, or an icon drawn from SVG path data. */
export type ParticleShape = string | ParticleIcon;

export interface ParticleMorphProps {
  /** What the dots form. Changing it sends every dot to the new shape. */
  shape?: ParticleShape;
  /** Distance between dots, in px. Smaller is sharper and uses more dots. Default: 4 */
  gap?: number;
  /** Diameter of one dot, in px. Default: 0.75 of `gap` */
  dotSize?: number;
  /** Rough length of a morph, in seconds. Default: 0.9 */
  duration?: number;
  /** How far around the pointer dots are pushed away, in px. 0 turns it off. Default: 48 */
  scatterRadius?: number;
  /** Called when the dots come to rest in a new shape. */
  onSettled?: () => void;
  /** Classes merged onto the root. Set height, text colour, and font here. */
  className?: string;
}

const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
const MAX_DOTS = 5000;
const FIT = 0.8;
const SPREAD = 0.28;
const DAMPING = 0.82;
const SWIRL = 0.25;
const SWIRL_SPREAD = 0.45;
const SWIRL_FADE = 40;
const PUSH = 1.1;
const BURST_SPEED = 900;
const BURST_REACH = 2.2;
const REDUCED_MS = 200;
const TAU = Math.PI * 2;

const DEMO_SHAPES: { label: string; shape: ParticleShape }[] = [
  { label: "BoseUI", shape: "BoseUI" },
  { label: "Motion", shape: "Motion" },
  {
    label: "Bolt",
    shape: {
      label: "Lightning bolt",
      path: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
      viewBox: 24,
    },
  },
  {
    label: "Heart",
    shape: {
      label: "Heart",
      path: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
      viewBox: 24,
    },
  },
  {
    label: "Star",
    shape: {
      label: "Star",
      path: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
      viewBox: 24,
    },
  },
];

interface Point {
  x: number;
  y: number;
}

interface Dot extends Point {
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  nextX: number;
  nextY: number;
  wait: number;
  r: number;
}

function hash(n: number) {
  let t = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  t ^= t >>> 13;
  t = Math.imul(t, 0xc2b2ae35);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  shape: ParticleShape,
  width: number,
  height: number,
  font: string
) {
  ctx.fillStyle = "#000";
  if (typeof shape === "string") {
    ctx.font = font.replace("{size}", "100");
    const wide = ctx.measureText(shape).width || 1;
    const size = Math.min(height * FIT, ((width * FIT) / wide) * 100);
    ctx.font = font.replace("{size}", String(size));
    const box = ctx.measureText(shape);
    const x =
      (width - box.actualBoundingBoxRight + box.actualBoundingBoxLeft) / 2;
    const y =
      (height + box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    ctx.fillText(shape, x, y);
    return;
  }
  const viewBox = shape.viewBox ?? 24;
  const side = Math.min(width, height) * FIT;
  ctx.save();
  ctx.translate((width - side) / 2, (height - side) / 2);
  ctx.scale(side / viewBox, side / viewBox);
  const path = new Path2D(shape.path);
  if (shape.strokeWidth) {
    ctx.lineWidth = shape.strokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(path);
  } else {
    ctx.fill(path);
  }
  ctx.restore();
}

function sampleShape(
  shape: ParticleShape,
  width: number,
  height: number,
  gap: number,
  font: string
): Point[] {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  drawShape(ctx, shape, width, height, font);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const collect = (pitch: number) => {
    const points: Point[] = [];
    const startX = (canvas.width / 2) % pitch;
    const startY = (canvas.height / 2) % pitch;
    const reach = pitch / 3;
    for (let y = startY; y < canvas.height; y += pitch) {
      for (let x = startX; x < canvas.width; x += pitch) {
        let ink = 0;
        for (let row = -1; row <= 1; row++) {
          for (let col = -1; col <= 1; col++) {
            const px = Math.floor(x + col * reach);
            const py = Math.floor(y + row * reach);
            if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) {
              continue;
            }
            ink += data[(py * canvas.width + px) * 4 + 3];
          }
        }
        if (ink > 9 * 115) points.push({ x, y });
      }
    }
    return points;
  };

  let pitch = Math.max(2, gap);
  let points = collect(pitch);
  while (points.length > MAX_DOTS) {
    pitch *= Math.sqrt(points.length / MAX_DOTS) * 1.02;
    points = collect(pitch);
  }
  return points;
}

function assign(
  dots: Dot[],
  points: Point[],
  width: number,
  spread: number,
  instant: boolean
) {
  if (points.length === 0) {
    dots.length = 0;
    return;
  }
  const born = dots.length;
  while (dots.length < points.length) {
    const index = dots.length;
    const r = hash(index);
    const from = born ? dots[Math.floor(r * born)] : points[index];
    dots.push({
      x: from.x,
      y: from.y,
      vx: 0,
      vy: 0,
      tx: from.x,
      ty: from.y,
      nextX: from.x,
      nextY: from.y,
      wait: 0,
      r,
    });
  }
  const noise = width * 0.12;
  const order = <T extends Point>(list: T[], seed: number) =>
    list
      .map((item, index) => ({
        item,
        key: item.x + hash(index + seed) * noise,
      }))
      .sort((a, b) => a.key - b.key)
      .map(({ item }) => item);

  const places = order(points, 7919);
  order(dots, 104729).forEach((dot, index) => {
    const share = index / dots.length;
    const place = places[Math.floor((index * places.length) / dots.length)];
    dot.nextX = place.x;
    dot.nextY = place.y;
    dot.wait = instant ? 0 : (share * 0.7 + dot.r * 0.3) * spread;
    if (!instant) return;
    dot.x = dot.tx = place.x;
    dot.y = dot.ty = place.y;
    dot.vx = dot.vy = 0;
  });
}

function step(
  dots: Dot[],
  dt: number,
  duration: number,
  pointer: Point | null,
  radius: number
) {
  const pace = 9.5 / Math.max(0.1, duration);
  let moving = false;
  for (const dot of dots) {
    if (dot.wait > 0) {
      dot.wait -= dt;
      moving = true;
    }
    if (dot.wait <= 0) {
      dot.tx = dot.nextX;
      dot.ty = dot.nextY;
    }
    const omega = pace * (0.85 + dot.r * 0.4);
    const pull = omega * omega;
    const dx = dot.tx - dot.x;
    const dy = dot.ty - dot.y;
    const curve = Math.min(1, (Math.abs(dx) + Math.abs(dy)) / SWIRL_FADE);
    const swirl =
      (SWIRL + SWIRL_SPREAD * dot.r) *
      ((dot.r * 97) % 1 < 0.5 ? -1 : 1) *
      curve;
    let ax = pull * (dx - dy * swirl);
    let ay = pull * (dy + dx * swirl);

    if (pointer && radius > 0) {
      const awayX = dot.x - pointer.x;
      const awayY = dot.y - pointer.y;
      const distance = Math.hypot(awayX, awayY) || 0.01;
      if (distance < radius) {
        const force = (pull * PUSH * (radius - distance)) / distance;
        ax += awayX * force;
        ay += awayY * force;
      }
    }

    const drag = Math.exp(-2 * DAMPING * omega * dt);
    dot.vx = (dot.vx + ax * dt) * drag;
    dot.vy = (dot.vy + ay * dt) * drag;
    dot.x += dot.vx * dt;
    dot.y += dot.vy * dt;

    if (Math.abs(dot.vx) + Math.abs(dot.vy) > 1.5) moving = true;
    else if (!pointer && Math.abs(dx) + Math.abs(dy) > 0.3) moving = true;
  }
  return moving;
}

function paint(
  canvas: HTMLCanvasElement,
  dots: Dot[],
  size: number,
  color: string
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color;
  const radius = size / 2;
  ctx.beginPath();
  for (const dot of dots) {
    ctx.moveTo(dot.x + radius, dot.y);
    ctx.arc(dot.x, dot.y, radius, 0, TAU);
  }
  ctx.fill();
}

/**
 * Canvas dot-matrix morph between words and SVG path icons.
 * Dots curve along swirling paths, scatter away from the pointer,
 * burst outward on press, and sleep when at rest.
 */
function ParticleMorphCanvas({
  shape,
  gap = 4,
  dotSize = gap * 0.75,
  duration = 0.9,
  scatterRadius = 48,
  onSettled,
  className,
}: Required<Pick<ParticleMorphProps, "shape">> & Omit<ParticleMorphProps, "shape">) {
  const reduce = useReducedMotion() ?? false;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dots = useRef<Dot[]>([]);
  const pointer = useRef<Point | null>(null);
  const box = useRef({ width: 0, height: 0 });
  const frame = useRef(0);
  const morphing = useRef(false);
  const shapeKey = typeof shape === "string" ? shape : JSON.stringify(shape);

  const live = useRef({
    shape,
    gap,
    dotSize,
    duration,
    scatterRadius,
    onSettled,
    reduce,
  });
  useLayoutEffect(() => {
    live.current = {
      shape,
      gap,
      dotSize,
      duration,
      scatterRadius,
      onSettled,
      reduce,
    };
  });

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas && box.current.width) {
      paint(
        canvas,
        dots.current,
        live.current.dotSize,
        getComputedStyle(canvas).color
      );
    }
  }, []);

  const wake = useCallback(() => {
    if (frame.current) return;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const { duration: seconds, scatterRadius: radius } = live.current;
      const moving = step(dots.current, dt, seconds, pointer.current, radius);
      if (!moving && !pointer.current) {
        for (const dot of dots.current) {
          dot.x = dot.tx;
          dot.y = dot.ty;
          dot.vx = dot.vy = 0;
        }
      }
      render();
      frame.current = moving ? requestAnimationFrame(tick) : 0;
      if (!moving && morphing.current) {
        morphing.current = false;
        live.current.onSettled?.();
      }
    };
    frame.current = requestAnimationFrame(tick);
  }, [render]);

  const form = useCallback(
    (instant: boolean) => {
      const canvas = canvasRef.current;
      const { width, height } = box.current;
      if (!canvas || !width || !height) return;
      const { shape: next, gap: pitch, duration: seconds } = live.current;
      const { fontFamily, fontWeight } = getComputedStyle(canvas);
      const points = sampleShape(
        next,
        width,
        height,
        pitch,
        `${fontWeight} {size}px ${fontFamily}`
      );
      assign(dots.current, points, width, seconds * SPREAD, instant);
      if (instant) render();
      else wake();
    },
    [render, wake]
  );

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      box.current = { width, height };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      form(true);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [form]);

  useEffect(() => {
    let mounted = true;
    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => {
        if (mounted && !morphing.current) form(true);
      });
    }
    return () => {
      mounted = false;
    };
  }, [form]);

  const formed = useRef(shapeKey);
  useEffect(() => {
    if (formed.current === shapeKey) return;
    formed.current = shapeKey;
    if (!live.current.reduce) {
      morphing.current = true;
      form(false);
      return;
    }
    form(true);
    canvasRef.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], {
      duration: REDUCED_MS,
      easing: EASE_OUT_CSS,
    });
    live.current.onSettled?.();
  }, [shapeKey, form]);

  useEffect(() => {
    form(true);
  }, [gap, dotSize, form]);

  useEffect(() => {
    const observer = new MutationObserver(render);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    const onEnd = (event: TransitionEvent) => {
      const canvas = canvasRef.current;
      if (
        canvas &&
        event.propertyName === "color" &&
        event.target instanceof Node &&
        event.target.contains(canvas)
      ) {
        render();
      }
    };
    document.addEventListener("transitionend", onEnd);
    return () => {
      observer.disconnect();
      document.removeEventListener("transitionend", onEnd);
    };
  }, [render]);

  const active = !reduce && scatterRadius > 0;
  const track = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    pointer.current = {
      x: event.nativeEvent.offsetX,
      y: event.nativeEvent.offsetY,
    };
    wake();
  };
  const release = () => {
    if (!pointer.current) return;
    pointer.current = null;
    wake();
  };
  const burst = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    track(event);
    const { offsetX, offsetY } = event.nativeEvent;
    const reach = scatterRadius * BURST_REACH;
    for (const dot of dots.current) {
      const dx = dot.x - offsetX;
      const dy = dot.y - offsetY;
      const distance = Math.hypot(dx, dy) || 0.01;
      if (distance > reach) continue;
      const speed =
        (BURST_SPEED * (1 - distance / reach) * (0.6 + dot.r * 0.8)) / distance;
      dot.vx += dx * speed;
      dot.vy += dy * speed;
    }
  };

  return (
    <div
      className={cn(
        "relative h-44 w-full font-bold text-neutral-950 dark:text-white",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={typeof shape === "string" ? shape : shape.label}
        onPointerMove={track}
        onPointerDown={burst}
        onPointerLeave={release}
        onPointerCancel={release}
        onPointerUp={(event) => {
          if (event.pointerType !== "mouse") release();
        }}
        className="absolute inset-0 size-full touch-pan-y"
      />
    </div>
  );
}

/**
 * When `shape` is omitted, renders an interactive switcher demoing words and icons.
 */
export function ParticleMorph(props: ParticleMorphProps) {
  const [idx, setIdx] = useState(0);

  if (props.shape !== undefined) {
    return <ParticleMorphCanvas {...props} shape={props.shape} />;
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <ParticleMorphCanvas
        {...props}
        shape={DEMO_SHAPES[idx].shape}
        className={cn("h-48", props.className)}
      />
      <div
        role="tablist"
        aria-label="Particle morph shapes"
        className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-neutral-200 bg-neutral-100/80 p-1 dark:border-white/[0.08] dark:bg-white/[0.04]"
      >
        {DEMO_SHAPES.map((item, i) => {
          const active = i === idx;
          return (
            <button
              key={item.label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setIdx(i)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                active
                  ? "bg-white text-neutral-950 shadow-xs dark:bg-white/[0.14] dark:text-white"
                  : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ParticleMorph;
