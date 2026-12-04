"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  LayoutGroup,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

/* ============================================================================
 * TUNING CONSTANTS
 * ========================================================================== */

export const LOUPE_SIZE = 152;
export const LOUPE_SPRING = {
  stiffness: 420,
  damping: 32,
  mass: 0.4,
};
export const PILL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
};
export const ZOOM_OPTIONS = [1.75, 2.25, 3] as const;

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface ComparisonItem {
  id: string;
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  alt: string;
  title?: string;
  caption?: string;
}

export type ComparisonMode = "split" | "loupe";

export interface ComparisonLoupeGalleryProps {
  items: ComparisonItem[];
  defaultMode?: ComparisonMode;
  defaultSplit?: number;
  className?: string;
}

/* ============================================================================
 * ICONS
 * ========================================================================== */

function IconSplit({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M8 2v12M5 8H2.5M13.5 8H11M5 6.5L3.5 8 5 9.5M11 6.5L12.5 8 11 9.5" />
    </svg>
  );
}

function IconLoupe({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </svg>
  );
}

/* ============================================================================
 * COMPARISON LOUPE GALLERY
 * ========================================================================== */

export function ComparisonLoupeGallery({
  items,
  defaultMode = "split",
  defaultSplit = 50,
  className,
}: ComparisonLoupeGalleryProps) {
  const galleryId = useId();
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [mode, setMode] = useState<ComparisonMode>(defaultMode);
  const [splitPercent, setSplitPercent] = useState(
    Math.min(100, Math.max(0, defaultSplit))
  );
  const [zoomLevel, setZoomLevel] = useState<number>(ZOOM_OPTIONS[1]);
  const [loupeActive, setLoupeActive] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 720, height: 420 });
  const [draggingSplit, setDraggingSplit] = useState(false);

  const rawX = useMotionValue(360);
  const rawY = useMotionValue(210);
  const loupeX = useSpring(rawX, LOUPE_SPRING);
  const loupeY = useSpring(rawY, LOUPE_SPRING);
  const [loupePos, setLoupePos] = useState({ x: 360, y: 210 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      setStageSize({
        width: el.clientWidth || 720,
        height: el.clientHeight || 420,
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const u1 = loupeX.on("change", (x) =>
      setLoupePos((p) => ({ ...p, x }))
    );
    const u2 = loupeY.on("change", (y) =>
      setLoupePos((p) => ({ ...p, y }))
    );
    return () => {
      u1();
      u2();
    };
  }, [loupeX, loupeY]);

  const activeItem = items[activeIndex];

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(100, Math.max(0, Math.round(pct * 10) / 10)));
  }, []);

  const updateLoupeFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = Math.min(rect.width, Math.max(0, clientX - rect.left));
      const y = Math.min(rect.height, Math.max(0, clientY - rect.top));
      if (prefersReduced) {
        loupeX.jump(x);
        loupeY.jump(y);
      } else {
        rawX.set(x);
        rawY.set(y);
      }
    },
    [loupeX, loupeY, prefersReduced, rawX, rawY]
  );

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (mode === "split") {
      setDraggingSplit(true);
      updateSplitFromClientX(e.clientX);
    } else {
      setLoupeActive(true);
      updateLoupeFromPointer(e.clientX, e.clientY);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode === "split") {
      if (draggingSplit) {
        updateSplitFromClientX(e.clientX);
      }
    } else {
      if (!loupeActive) setLoupeActive(true);
      updateLoupeFromPointer(e.clientX, e.clientY);
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingSplit) setDraggingSplit(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplitPercent((p) => Math.max(0, p - step));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplitPercent((p) => Math.min(100, p + step));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSplitPercent(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setSplitPercent(100);
    }
  };

  if (!activeItem) return null;

  return (
    <LayoutGroup id={galleryId}>
      <div className={cx("w-full space-y-4 font-sans", className)}>
        {/* Top Mode & Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Inspection mode"
            className="inline-flex items-center rounded-full border border-black/10 bg-neutral-100 p-1 dark:border-white/10 dark:bg-neutral-900"
          >
            {(
              [
                { id: "split", label: "Split", Icon: IconSplit },
                { id: "loupe", label: "Loupe", Icon: IconLoupe },
              ] as const
            ).map(({ id, label, Icon }) => {
              const selected = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMode(id)}
                  className={cx(
                    "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                    selected
                      ? "text-white dark:text-neutral-950"
                      : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={`compare-pill-${galleryId}`}
                      transition={
                        prefersReduced ? { duration: 0.15 } : PILL_SPRING
                      }
                      className="absolute inset-0 rounded-full bg-neutral-950 dark:bg-white"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {mode === "split" ? (
            <span className="font-mono text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400">
              {Math.round(splitPercent)}% / {Math.round(100 - splitPercent)}%
            </span>
          ) : (
            <div className="flex items-center gap-1">
              {ZOOM_OPTIONS.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoomLevel(z)}
                  className={cx(
                    "rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors",
                    zoomLevel === z
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-black/10 bg-white text-neutral-600 hover:text-neutral-950 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {z}x
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Comparison / Loupe Stage */}
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onPointerLeave={() => {
            if (mode === "loupe") setLoupeActive(false);
          }}
          className={cx(
            "relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/10 bg-neutral-100 select-none touch-none dark:border-white/10 dark:bg-neutral-900",
            mode === "split" ? "cursor-ew-resize" : "cursor-crosshair"
          )}
        >
          {/* Base After Image */}
          <img
            src={activeItem.afterSrc}
            alt={activeItem.alt}
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover"
          />

          {/* SPLIT MODE */}
          {mode === "split" && (
            <>
              <div
                aria-hidden="true"
                style={{
                  clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
                }}
                className="pointer-events-none absolute inset-0"
              >
                <img
                  src={activeItem.beforeSrc}
                  alt=""
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Before / After Labels */}
              <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white uppercase backdrop-blur-sm">
                {activeItem.beforeLabel ?? "Before"}
              </span>
              <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white uppercase backdrop-blur-sm">
                {activeItem.afterLabel ?? "After"}
              </span>

              {/* Draggable Divider */}
              <div
                role="slider"
                tabIndex={0}
                aria-label="Comparison split position"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPercent)}
                onKeyDown={handleSliderKeyDown}
                style={{ left: `${splitPercent}%` }}
                className="absolute inset-y-0 z-20 -translate-x-1/2 focus-visible:outline-none"
              >
                <div className="h-full w-px bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)]" />
                <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white shadow-lg backdrop-blur-md">
                  <IconSplit className="h-4 w-4" />
                </div>
              </div>
            </>
          )}

          {/* LOUPE MODE */}
          {mode === "loupe" && loupeActive && (
            <div
              aria-hidden="true"
              style={{
                width: LOUPE_SIZE,
                height: LOUPE_SIZE,
                left: loupePos.x - LOUPE_SIZE / 2,
                top: loupePos.y - LOUPE_SIZE / 2,
              }}
              className="pointer-events-none absolute z-20 overflow-hidden rounded-full border-2 border-white/90 bg-black shadow-2xl ring-1 ring-black/40"
            >
              <img
                src={activeItem.afterSrc}
                alt=""
                draggable={false}
                style={{
                  width: stageSize.width * zoomLevel,
                  height: stageSize.height * zoomLevel,
                  maxWidth: "none",
                  transform: `translate3d(${
                    LOUPE_SIZE / 2 - loupePos.x * zoomLevel
                  }px, ${LOUPE_SIZE / 2 - loupePos.y * zoomLevel}px, 0)`,
                }}
                className="object-cover"
              />
              <div className="absolute inset-0 rounded-full shadow-[inset_0_0_16px_rgba(0,0,0,0.35)]" />
            </div>
          )}

          {/* Bottom Caption */}
          {(activeItem.title || activeItem.caption) && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 pt-10 text-white">
              {activeItem.title && (
                <p className="text-sm font-medium">{activeItem.title}</p>
              )}
              {activeItem.caption && (
                <p className="mt-0.5 text-xs text-white/75">
                  {activeItem.caption}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Pair Selector Strip */}
        {items.length > 1 && (
          <div className="flex items-center justify-center gap-2">
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Inspect pair ${idx + 1}: ${item.title || item.alt}`}
                  aria-current={selected ? "true" : undefined}
                  className={cx(
                    "relative h-12 w-16 overflow-hidden rounded-xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                    selected
                      ? "border-neutral-900 ring-2 ring-neutral-900/25 opacity-100 dark:border-white dark:ring-white/30"
                      : "border-black/10 opacity-55 hover:opacity-90 dark:border-white/10"
                  )}
                >
                  <img
                    src={item.afterSrc}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </LayoutGroup>
  );
}

/* ============================================================================
 * DEMO
 * ========================================================================== */

const COMPARISON_DEMO_ITEMS: ComparisonItem[] = [
  {
    id: "cmp-1",
    beforeSrc: "https://picsum.photos/id/10/1400/875?grayscale",
    afterSrc: "https://picsum.photos/id/10/1400/875",
    beforeLabel: "Monochrome",
    afterLabel: "Color",
    alt: "Alpine conifer ridge comparison",
    title: "Alpine Pine",
    caption: "Drag the divider or switch to Loupe to inspect foliage detail",
  },
  {
    id: "cmp-2",
    beforeSrc: "https://picsum.photos/id/11/1400/875?grayscale",
    afterSrc: "https://picsum.photos/id/11/1400/875",
    beforeLabel: "Monochrome",
    afterLabel: "Color",
    alt: "Valley stream comparison",
    title: "Valley Stream",
    caption: "Glacial water and granite texture inspection",
  },
  {
    id: "cmp-3",
    beforeSrc: "https://picsum.photos/id/84/1400/875?grayscale",
    afterSrc: "https://picsum.photos/id/84/1400/875",
    beforeLabel: "Monochrome",
    afterLabel: "Color",
    alt: "Suspension bridge in coastal fog",
    title: "Suspension",
    caption: "Steel cable tension and atmospheric haze",
  },
  {
    id: "cmp-4",
    beforeSrc: "https://picsum.photos/id/164/1400/875?grayscale",
    afterSrc: "https://picsum.photos/id/164/1400/875",
    beforeLabel: "Monochrome",
    afterLabel: "Color",
    alt: "Harbor reflections at dawn",
    title: "Harbor",
    caption: "Water surface reflections and warm dawn tones",
  },
];

export function ComparisonLoupeGalleryDemo({
  className,
}: {
  className?: string;
}) {
  return (
    <div className={cx("w-full", className)}>
      <ComparisonLoupeGallery items={COMPARISON_DEMO_ITEMS} />
    </div>
  );
}

export default ComparisonLoupeGallery;
