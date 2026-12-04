"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";

/* ============================================================================
 * TUNING CONSTANTS
 * ========================================================================== */

export const CANVAS_SPRING = {
  type: "spring" as const,
  stiffness: 240,
  damping: 30,
  mass: 0.9,
};

export const CANVAS_MIN_ZOOM = 0.45;
export const CANVAS_MAX_ZOOM = 2.2;
export const CANVAS_ZOOM_STEP = 0.22;
export const CANVAS_DEFAULT_HEIGHT = 540;

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/* ============================================================================
 * TYPES & LAYOUT HELPER
 * ========================================================================== */

export interface SpatialCanvasItem {
  id: string;
  src: string;
  thumbSrc?: string;
  alt: string;
  width: number;
  height: number;
  x?: number;
  y?: number;
  title?: string;
  caption?: string;
}

export interface PlacedCanvasItem<T extends SpatialCanvasItem = SpatialCanvasItem> {
  item: T;
  x: number;
  y: number;
  displayWidth: number;
  displayHeight: number;
}

/**
 * Computes deterministic non-overlapping canvas coordinates when x/y are omitted.
 */
export function layoutSpatialItems<T extends SpatialCanvasItem>(
  items: readonly T[],
  baseCardWidth = 220
): {
  placed: PlacedCanvasItem<T>[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number };
} {
  const placed: PlacedCanvasItem<T>[] = items.map((item, idx) => {
    const ratio = item.width > 0 && item.height > 0 ? item.height / item.width : 1;
    const displayWidth = Math.round(
      ratio < 0.85 ? baseCardWidth * 1.15 : baseCardWidth * 0.92
    );
    const displayHeight = Math.round(displayWidth * ratio);

    if (typeof item.x === "number" && typeof item.y === "number") {
      return { item, x: item.x, y: item.y, displayWidth, displayHeight };
    }

    // Deterministic staggered studio board arrangement around (0, 0)
    const cols = 4;
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cellW = 290;
    const cellH = 310;
    const jitterX = ((idx * 37) % 48) - 24;
    const jitterY = ((idx * 53) % 44) - 22 + (col % 2 === 1 ? 42 : -18);

    const x = Math.round((col - (cols - 1) / 2) * cellW + jitterX - displayWidth / 2);
    const y = Math.round((row - 1) * cellH + jitterY - displayHeight / 2);

    return { item, x, y, displayWidth, displayHeight };
  });

  if (placed.length === 0) {
    return {
      placed,
      bounds: { minX: -300, minY: -300, maxX: 300, maxY: 300, width: 600, height: 600 },
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const p of placed) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x + p.displayWidth);
    maxY = Math.max(maxY, p.y + p.displayHeight);
  }

  const pad = 120;
  minX -= pad;
  minY -= pad;
  maxX += pad;
  maxY += pad;

  return {
    placed,
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: Math.max(400, maxX - minX),
      height: Math.max(400, maxY - minY),
    },
  };
}

/* ============================================================================
 * ICONS
 * ========================================================================== */

function IconPlus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M8 3.5v9M3.5 8h9" />
    </svg>
  );
}

function IconMinus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M3.5 8h9" />
    </svg>
  );
}

function IconReset({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.5 8a5.5 5.5 0 1 0 1.4-3.7L2.5 5.8" />
      <path d="M2.5 2.5v3.3h3.3" />
    </svg>
  );
}

function IconClose({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

/* ============================================================================
 * SPATIAL CANVAS GALLERY
 * ========================================================================== */

export interface SpatialCanvasGalleryProps {
  items: SpatialCanvasItem[];
  height?: number;
  initialZoom?: number;
  showMinimap?: boolean;
  onSelect?: (item: SpatialCanvasItem | null) => void;
  className?: string;
}

export function SpatialCanvasGallery({
  items,
  height = CANVAS_DEFAULT_HEIGHT,
  initialZoom = 0.85,
  showMinimap = true,
  onSelect,
  className,
}: SpatialCanvasGalleryProps) {
  const prefersReduced = useReducedMotion();
  const instanceId = useId();
  const viewportRef = useRef<HTMLDivElement>(null);

  const [viewportSize, setViewportSize] = useState({ width: 880, height });
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [zoomDisplay, setZoomDisplay] = useState<number>(initialZoom);
  const [isDragging, setIsDragging] = useState(false);

  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const scale = useMotionValue(initialZoom);

  // Trackpan state for minimap viewport box
  const [cameraState, setCameraState] = useState({
    x: 0,
    y: 0,
    z: initialZoom,
  });

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const { placed, bounds } = useMemo(() => layoutSpatialItems(items), [items]);

  // Measure viewport via ResizeObserver
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      setViewportSize({ width: el.clientWidth || 880, height: el.clientHeight || height });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  // Sync motion values to minimap/HUD
  useEffect(() => {
    const sync = () => {
      setCameraState({ x: panX.get(), y: panY.get(), z: scale.get() });
      setZoomDisplay(scale.get());
    };
    const u1 = panX.on("change", sync);
    const u2 = panY.on("change", sync);
    const u3 = scale.on("change", sync);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [panX, panY, scale]);

  const animateCameraTo = useCallback(
    (targetX: number, targetY: number, targetZoom: number) => {
      const clampedZoom = Math.min(CANVAS_MAX_ZOOM, Math.max(CANVAS_MIN_ZOOM, targetZoom));
      if (prefersReduced) {
        panX.set(targetX);
        panY.set(targetY);
        scale.set(clampedZoom);
        return;
      }
      animate(panX, targetX, CANVAS_SPRING);
      animate(panY, targetY, CANVAS_SPRING);
      animate(scale, clampedZoom, CANVAS_SPRING);
    },
    [panX, panY, prefersReduced, scale]
  );

  const resetView = useCallback(() => {
    setFocusedId(null);
    onSelect?.(null);
    animateCameraTo(0, 0, initialZoom);
  }, [animateCameraTo, initialZoom, onSelect]);

  const focusItem = useCallback(
    (entry: PlacedCanvasItem) => {
      const cxItem = entry.x + entry.displayWidth / 2;
      const cyItem = entry.y + entry.displayHeight / 2;
      const targetZoom = Math.min(
        1.45,
        Math.max(0.95, (viewportSize.height * 0.62) / entry.displayHeight)
      );
      setFocusedId(entry.item.id);
      onSelect?.(entry.item);
      animateCameraTo(-cxItem * targetZoom, -cyItem * targetZoom, targetZoom);
    },
    [animateCameraTo, onSelect, viewportSize.height]
  );

  const adjustZoom = useCallback(
    (delta: number) => {
      const next = Math.min(CANVAS_MAX_ZOOM, Math.max(CANVAS_MIN_ZOOM, scale.get() + delta));
      const ratio = next / scale.get();
      animateCameraTo(panX.get() * ratio, panY.get() * ratio, next);
    },
    [animateCameraTo, panX, panY, scale]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
        e.preventDefault();
        const delta = -e.deltaY * 0.0018;
        const next = Math.min(CANVAS_MAX_ZOOM, Math.max(CANVAS_MIN_ZOOM, scale.get() + delta));
        const ratio = next / scale.get();
        panX.set(panX.get() * ratio);
        panY.set(panY.get() * ratio);
        scale.set(next);
      }
    },
    [panX, panY, scale]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: panX.get(),
      originY: panY.get(),
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragStateRef.current.moved = true;
    }
    panX.set(dragStateRef.current.originX + dx);
    panY.set(dragStateRef.current.originY + dy);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && focusedId) {
      e.preventDefault();
      resetView();
    } else if (e.key === "=" || e.key === "+") {
      e.preventDefault();
      adjustZoom(CANVAS_ZOOM_STEP);
    } else if (e.key === "-") {
      e.preventDefault();
      adjustZoom(-CANVAS_ZOOM_STEP);
    } else if (e.key === "0") {
      e.preventDefault();
      resetView();
    }
  };

  const focusedEntry = useMemo(
    () => placed.find((p) => p.item.id === focusedId) ?? null,
    [focusedId, placed]
  );

  // Minimap scaling
  const minimapW = 132;
  const minimapH = Math.round((bounds.height / bounds.width) * minimapW);
  const mmScale = minimapW / bounds.width;

  const vpWorldW = viewportSize.width / cameraState.z;
  const vpWorldH = viewportSize.height / cameraState.z;
  const vpWorldLeft = -cameraState.x / cameraState.z - vpWorldW / 2;
  const vpWorldTop = -cameraState.y / cameraState.z - vpWorldH / 2;

  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      role="region"
      aria-label="Spatial moodboard gallery. Drag to pan, scroll to zoom, click any frame to focus."
      onKeyDown={handleKeyDown}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ height }}
      className={cx(
        "relative w-full overflow-hidden rounded-2xl border border-black/10 bg-neutral-50 font-sans select-none dark:border-white/10 dark:bg-neutral-950",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
        isDragging ? "cursor-grabbing" : "cursor-grab",
        className
      )}
    >
      {/* Subtle monochrome dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(120,120,120,0.28) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* World Canvas Origin centered in viewport */}
      <div className="pointer-events-none absolute left-1/2 top-1/2">
        <motion.div
          style={{
            x: panX,
            y: panY,
            scale,
            transformOrigin: "0 0",
          }}
          className="relative"
        >
          {placed.map((entry) => {
            const isFocused = entry.item.id === focusedId;
            return (
              <button
                key={`${instanceId}-${entry.item.id}`}
                type="button"
                onClick={() => {
                  if (dragStateRef.current.moved) return;
                  if (isFocused) {
                    resetView();
                  } else {
                    focusItem(entry);
                  }
                }}
                aria-label={`Focus image: ${entry.item.alt}`}
                style={{
                  left: entry.x,
                  top: entry.y,
                  width: entry.displayWidth,
                  height: entry.displayHeight,
                }}
                className={cx(
                  "pointer-events-auto group absolute overflow-hidden rounded-xl border bg-neutral-200 shadow-md transition-shadow duration-300 dark:bg-neutral-900",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                  isFocused
                    ? "z-20 border-neutral-900 shadow-2xl ring-2 ring-neutral-900/20 dark:border-white dark:ring-white/25"
                    : "z-10 border-black/10 hover:z-20 hover:shadow-xl dark:border-white/10"
                )}
              >
                <img
                  src={entry.item.thumbSrc ?? entry.item.src}
                  alt={entry.item.alt}
                  width={entry.item.width}
                  height={entry.item.height}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]"
                />
                {(entry.item.title || entry.item.caption) && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5 pt-7 text-left opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {entry.item.title && (
                      <p className="truncate text-xs font-medium text-white">
                        {entry.item.title}
                      </p>
                    )}
                    {entry.item.caption && (
                      <p className="truncate text-[10px] text-white/75">
                        {entry.item.caption}
                      </p>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </motion.div>
      </div>

      {/* Top-Left Zoom & Reset Controls */}
      <div className="absolute left-3 top-3 z-30 flex items-center gap-1.5 rounded-full border border-black/10 bg-white/85 p-1 backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/85">
        <button
          type="button"
          onClick={() => adjustZoom(-CANVAS_ZOOM_STEP)}
          aria-label="Zoom out"
          className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-black/5 hover:text-black dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <IconMinus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[44px] text-center font-mono text-[11px] text-neutral-700 tabular-nums dark:text-neutral-300">
          {Math.round(zoomDisplay * 100)}%
        </span>
        <button
          type="button"
          onClick={() => adjustZoom(CANVAS_ZOOM_STEP)}
          aria-label="Zoom in"
          className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-black/5 hover:text-black dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <IconPlus className="h-3.5 w-3.5" />
        </button>
        <div className="h-4 w-px bg-black/10 dark:bg-white/15" />
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset canvas view"
          className="flex h-7 items-center gap-1 rounded-full px-2.5 font-mono text-[11px] text-neutral-700 transition-colors hover:bg-black/5 hover:text-black dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <IconReset className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Focused Item Pill */}
      <AnimatePresence>
        {focusedEntry && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: prefersReduced ? 0.12 : 0.22 }}
            className="absolute bottom-3 left-3 z-30 flex max-w-xs items-center gap-3 rounded-full border border-black/10 bg-white/90 py-1.5 pl-3.5 pr-1.5 shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/90"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-neutral-900 dark:text-white">
                {focusedEntry.item.title || focusedEntry.item.alt}
              </p>
              {focusedEntry.item.caption && (
                <p className="truncate text-[10px] text-neutral-500 dark:text-neutral-400">
                  {focusedEntry.item.caption}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={resetView}
              aria-label="Clear focus"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Corner Minimap */}
      {showMinimap && (
        <div
          aria-hidden="true"
          style={{ width: minimapW, height: minimapH }}
          className="pointer-events-none absolute bottom-3 right-3 z-30 hidden overflow-hidden rounded-xl border border-black/10 bg-white/80 backdrop-blur-md sm:block dark:border-white/15 dark:bg-neutral-900/80"
        >
          {placed.map((entry) => (
            <div
              key={entry.item.id}
              style={{
                left: (entry.x - bounds.minX) * mmScale,
                top: (entry.y - bounds.minY) * mmScale,
                width: Math.max(4, entry.displayWidth * mmScale),
                height: Math.max(4, entry.displayHeight * mmScale),
              }}
              className={cx(
                "absolute rounded-[2px]",
                entry.item.id === focusedId
                  ? "bg-neutral-950 dark:bg-white"
                  : "bg-neutral-400/60 dark:bg-neutral-600/70"
              )}
            />
          ))}
          <div
            style={{
              left: (vpWorldLeft - bounds.minX) * mmScale,
              top: (vpWorldTop - bounds.minY) * mmScale,
              width: vpWorldW * mmScale,
              height: vpWorldH * mmScale,
            }}
            className="absolute rounded-sm border border-neutral-900 bg-neutral-900/10 dark:border-white dark:bg-white/10"
          />
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * DEMO
 * ========================================================================== */

const SPATIAL_DEMO_ITEMS: SpatialCanvasItem[] = [
  { id: "sc-1", src: "https://picsum.photos/id/10/900/1200", alt: "Conifer ridge in morning mist", width: 900, height: 1200, title: "Alpine Pine", caption: "Morning mist" },
  { id: "sc-2", src: "https://picsum.photos/id/11/1200/800", alt: "Glacial valley stream", width: 1200, height: 800, title: "Valley Stream", caption: "Granite basin" },
  { id: "sc-3", src: "https://picsum.photos/id/20/1200/800", alt: "Drafting desk with notebooks", width: 1200, height: 800, title: "Drafting Table", caption: "Analog study" },
  { id: "sc-4", src: "https://picsum.photos/id/24/900/1200", alt: "Archival paper folio", width: 900, height: 1200, title: "Folio IV", caption: "Paper grain" },
  { id: "sc-5", src: "https://picsum.photos/id/37/900/1125", alt: "Basalt tidepool reflections", width: 900, height: 1125, title: "Tidepool", caption: "Low tide" },
  { id: "sc-6", src: "https://picsum.photos/id/48/1200/800", alt: "Minimal aluminum workstation", width: 1200, height: 800, title: "Workstation", caption: "Monochrome" },
  { id: "sc-7", src: "https://picsum.photos/id/54/900/1200", alt: "Limestone mountain ridge", width: 900, height: 1200, title: "Ridge Line", caption: "High crest" },
  { id: "sc-8", src: "https://picsum.photos/id/84/1200/800", alt: "Suspension bridge in fog", width: 1200, height: 800, title: "Suspension", caption: "Coastal fog" },
  { id: "sc-9", src: "https://picsum.photos/id/137/1000/1000", alt: "Brutalist concrete stairwell", width: 1000, height: 1000, title: "Concrete", caption: "Geometry" },
  { id: "sc-10", src: "https://picsum.photos/id/164/1200/800", alt: "Calm harbor reflections", width: 1200, height: 800, title: "Harbor", caption: "Dawn light" },
];

export function SpatialCanvasGalleryDemo({ className }: { className?: string }) {
  return (
    <div className={cx("w-full space-y-2.5", className)}>
      <SpatialCanvasGallery items={SPATIAL_DEMO_ITEMS} height={500} />
      <p className="text-center font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
        Drag to pan · Scroll to zoom · Click any frame to focus
      </p>
    </div>
  );
}

export default SpatialCanvasGallery;
