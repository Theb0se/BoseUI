"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";

/* ============================================================================
 * 0. TUNING CONSTANTS
 * All motion physics, stagger timings, layout thresholds, and gesture bounds.
 * ========================================================================== */

export const GALLERY_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 30,
  mass: 0.9,
};

export const LAYOUT_SWITCH_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 32,
};

export const PILL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
};

export const ENTRANCE_EASE = [0.22, 1, 0.36, 1] as const;
export const ENTRANCE_DURATION = 0.7;
export const ENTRANCE_OFFSET_Y = 24;
export const ENTRANCE_INITIAL_SCALE = 0.96;
export const ENTRANCE_BLUR_PX = 12;
export const STAGGER_STEP_MS = 60;
export const STAGGER_MAX_MS = 400;

export const REDUCED_MOTION_DURATION = 0.2;
export const CHROME_REVEAL_DELAY = 0.15;

export const PARALLAX_RANGE_PERCENT = 6; // ±6% drift inside tile
export const SWIPE_OFFSET_THRESHOLD = 80;
export const SWIPE_VELOCITY_THRESHOLD = 420;
export const DISMISS_OFFSET_THRESHOLD = 120;
export const DISMISS_VELOCITY_THRESHOLD = 520;
export const MAX_ZOOM = 3;
export const DOUBLE_TAP_ZOOM = 2;

export const DOCK_BASE_SIZE = 38;
export const DOCK_MAGNIFIED_SIZE = 58;
export const DOCK_DISTANCE = 110;
export const DOCK_SPRING = {
  stiffness: 340,
  damping: 24,
  mass: 0.5,
};

const DEFAULT_CONTAINER_WIDTH = 960;
const JUSTIFIED_TARGET_ROW_HEIGHT = 240;

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/* ============================================================================
 * 1. TYPES & LAYOUT HELPERS (Exported & Typed)
 * ========================================================================== */

export interface GalleryItem {
  id: string;
  src: string;
  thumbSrc?: string;
  alt: string;
  width: number;
  height: number;
  title?: string;
  caption?: string;
  blurDataURL?: string;
}

export type GalleryLayoutMode = "masonry" | "bento" | "uniform" | "justified";
export type CaptionVisibility = "hover" | "always" | "never";

export interface ResponsiveColumns {
  base?: number;
  sm?: number;
  md?: number;
  lg?: number;
}

export interface MasonryColumnItem<T extends GalleryItem = GalleryItem> {
  item: T;
  index: number;
}

export interface BentoTileSpan {
  colSpan: 1 | 2;
  rowSpan: 1 | 2;
}

export interface BentoAssignedItem<T extends GalleryItem = GalleryItem> {
  item: T;
  index: number;
  colSpan: 1 | 2;
  rowSpan: 1 | 2;
}

export interface JustifiedRowItem<T extends GalleryItem = GalleryItem> {
  item: T;
  index: number;
  width: number;
  height: number;
}

export interface JustifiedRow<T extends GalleryItem = GalleryItem> {
  items: JustifiedRowItem<T>[];
  height: number;
}

/**
 * Resolves responsive column count from container width without accessing window.
 */
export function resolveColumnCount(
  containerWidth: number,
  columns?: number | ResponsiveColumns
): number {
  if (typeof columns === "number") {
    return Math.max(1, Math.round(columns));
  }
  const base = columns?.base ?? 2;
  const sm = columns?.sm ?? 2;
  const md = columns?.md ?? 3;
  const lg = columns?.lg ?? 4;

  if (containerWidth >= 1024) return lg;
  if (containerWidth >= 640) return md;
  if (containerWidth >= 420) return sm;
  return base;
}

/**
 * Shortest-column-first column balancing for masonry layout.
 */
export function computeMasonryColumns<T extends GalleryItem>(
  items: readonly T[],
  columnCount: number,
  gap: number
): MasonryColumnItem<T>[][] {
  const safeCols = Math.max(1, columnCount);
  const columns: MasonryColumnItem<T>[][] = Array.from(
    { length: safeCols },
    () => []
  );
  const heights = new Array<number>(safeCols).fill(0);

  items.forEach((item, index) => {
    let shortestCol = 0;
    for (let c = 1; c < safeCols; c++) {
      if (heights[c] < heights[shortestCol]) {
        shortestCol = c;
      }
    }
    const aspect = item.width > 0 && item.height > 0 ? item.height / item.width : 1;
    columns[shortestCol].push({ item, index });
    heights[shortestCol] += aspect * 100 + gap;
  });

  return columns;
}

/**
 * Deterministic bento tile assignment based on natural aspect ratio.
 * Portrait -> 1x2, Wide -> 2x1, Periodic square-ish hero -> 2x2, Default -> 1x1.
 */
export function assignBentoTiles<T extends GalleryItem>(
  items: readonly T[]
): BentoAssignedItem<T>[] {
  return items.map((item, index) => {
    const ratio =
      item.width > 0 && item.height > 0 ? item.width / item.height : 1;

    let colSpan: 1 | 2 = 1;
    let rowSpan: 1 | 2 = 1;

    if (ratio >= 1.38) {
      colSpan = 2;
      rowSpan = 1;
    } else if (ratio <= 0.82) {
      colSpan = 1;
      rowSpan = 2;
    } else if (index % 7 === 0) {
      colSpan = 2;
      rowSpan = 2;
    }

    return { item, index, colSpan, rowSpan };
  });
}

/**
 * Computes equal-height justified rows that fill containerWidth (Flickr / Google Photos).
 */
export function computeJustifiedRows<T extends GalleryItem>(
  items: readonly T[],
  containerWidth: number,
  gap: number,
  targetRowHeight: number = JUSTIFIED_TARGET_ROW_HEIGHT
): JustifiedRow<T>[] {
  if (items.length === 0 || containerWidth <= 0) return [];

  const rows: JustifiedRow<T>[] = [];
  let currentRow: Array<{ item: T; index: number; aspect: number }> = [];
  let aspectSum = 0;

  const flushRow = (isLastRow: boolean) => {
    if (currentRow.length === 0) return;
    const totalGap = gap * Math.max(0, currentRow.length - 1);
    const availableWidth = Math.max(100, containerWidth - totalGap);
    const naturalWidth = aspectSum * targetRowHeight;

    // Last incomplete row keeps targetRowHeight unless it already fills >80%
    const rowHeight =
      isLastRow && naturalWidth < availableWidth * 0.85
        ? targetRowHeight
        : availableWidth / aspectSum;

    rows.push({
      height: Math.round(rowHeight),
      items: currentRow.map((entry) => ({
        item: entry.item,
        index: entry.index,
        width: Math.round(entry.aspect * rowHeight),
        height: Math.round(rowHeight),
      })),
    });

    currentRow = [];
    aspectSum = 0;
  };

  items.forEach((item, index) => {
    const aspect =
      item.width > 0 && item.height > 0 ? item.width / item.height : 1;
    currentRow.push({ item, index, aspect });
    aspectSum += aspect;

    const totalGap = gap * Math.max(0, currentRow.length - 1);
    if (aspectSum * targetRowHeight + totalGap >= containerWidth) {
      flushRow(false);
    }
  });

  flushRow(true);
  return rows;
}

/* ============================================================================
 * 2. INTERNAL MONOCHROME ICONS (Zero external icon library dependency)
 * ========================================================================== */

function IconExpand({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 2h4v4M6 14H2v-4M14 2l-4.5 4.5M2 14l4.5-4.5" />
    </svg>
  );
}

function IconClose({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
    </svg>
  );
}

function IconChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 3.5L5.5 8 10 12.5" />
    </svg>
  );
}

function IconChevronRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 3.5L10.5 8 6 12.5" />
    </svg>
  );
}

function IconZoomIn({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14M7 5v4M5 7h4" />
    </svg>
  );
}

/* ============================================================================
 * 3. GALLERY TILE (Scroll entrance, blur-up, skeleton, parallax, hover)
 * ========================================================================== */

interface GalleryTileProps {
  item: GalleryItem;
  index: number;
  columnCount: number;
  radius: number;
  showCaptions: CaptionVisibility;
  parallax: boolean;
  isActive: boolean;
  aspectRatio?: string;
  className?: string;
  style?: React.CSSProperties;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  onOpen: (id: string) => void;
}

function GalleryTile({
  item,
  index,
  columnCount,
  radius,
  showCaptions,
  parallax,
  isActive,
  aspectRatio,
  className,
  style,
  buttonRef,
  onOpen,
}: GalleryTileProps) {
  const tileRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const prefersReduced = useReducedMotion();

  const isInView = useInView(tileRef, {
    once: true,
    margin: "-40px 0px -40px 0px",
  });

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  // Sync already-cached images on mount
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [item.thumbSrc, item.src]);

  // Subtle parallax inside tile
  const { scrollYProgress } = useScroll({
    target: tileRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${PARALLAX_RANGE_PERCENT}%`, `${PARALLAX_RANGE_PERCENT}%`]
  );

  const staggerDelaySec = prefersReduced
    ? 0
    : Math.min(
      (index % Math.max(1, columnCount)) * STAGGER_STEP_MS,
      STAGGER_MAX_MS
    ) / 1000;

  const hasCaption = Boolean(item.title || item.caption);

  return (
    <motion.div
      ref={tileRef}
      layout={!prefersReduced}
      transition={LAYOUT_SWITCH_SPRING}
      className={cx("relative w-full", className)}
      style={{
        ...style,
        aspectRatio,
        borderRadius: radius,
        willChange: hasEntered || prefersReduced ? "auto" : "transform, opacity",
      }}
    >
      <motion.div
        initial={
          prefersReduced
            ? { opacity: 0 }
            : {
              opacity: 0,
              y: ENTRANCE_OFFSET_Y,
              scale: ENTRANCE_INITIAL_SCALE,
            }
        }
        animate={
          isInView
            ? { opacity: 1, y: 0, scale: 1 }
            : prefersReduced
              ? { opacity: 0 }
              : {
                opacity: 0,
                y: ENTRANCE_OFFSET_Y,
                scale: ENTRANCE_INITIAL_SCALE,
              }
        }
        transition={
          prefersReduced
            ? { duration: REDUCED_MOTION_DURATION }
            : {
              duration: ENTRANCE_DURATION,
              ease: ENTRANCE_EASE,
              delay: staggerDelaySec,
            }
        }
        onAnimationComplete={() => setHasEntered(true)}
        className="h-full w-full"
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={() => onOpen(item.id)}
          aria-label={`Open image: ${item.alt}`}
          style={{ borderRadius: radius }}
          className={cx(
            "group relative block h-full w-full overflow-hidden text-left",
            "bg-neutral-100 dark:bg-neutral-900",
            "border border-black/[0.06] dark:border-white/[0.08]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
            isActive && "invisible pointer-events-none"
          )}
        >
          {/* Optional blurDataURL underlayer + soft monochrome skeleton shimmer */}
          {!isLoaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden bg-neutral-200/70 dark:bg-neutral-800/70"
            >
              {item.blurDataURL && (
                <img
                  src={item.blurDataURL}
                  alt=""
                  className="h-full w-full scale-110 object-cover opacity-60 blur-lg"
                />
              )}
              <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/25 to-transparent dark:via-white/10" />
            </div>
          )}

          {/* Shared-element container: unmounts layoutId while active in lightbox */}
          {!isActive && (
            <motion.div
              layoutId={prefersReduced ? undefined : `gallery-${item.id}`}
              transition={GALLERY_SPRING}
              className="relative h-full w-full overflow-hidden"
              style={{ borderRadius: radius }}
            >
              <motion.div
                style={
                  parallax && !prefersReduced
                    ? { y: parallaxY, scale: 1.14 }
                    : undefined
                }
                className="h-full w-full"
              >
                <img
                  ref={imgRef}
                  src={item.thumbSrc ?? item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  onLoad={() => setIsLoaded(true)}
                  style={{
                    filter:
                      !prefersReduced && (!isLoaded || !isInView)
                        ? `blur(${ENTRANCE_BLUR_PX}px)`
                        : "blur(0px)",
                  }}
                  className={cx(
                    "h-full w-full object-cover select-none",
                    "transition-[transform,opacity,filter] duration-500 ease-out",
                    isLoaded ? "opacity-100" : "opacity-0",
                    "[@media(hover:hover)]:group-hover:scale-[1.04]"
                  )}
                />
              </motion.div>
            </motion.div>
          )}

          {/* Expand badge (pointer hover only) */}
          <span
            aria-hidden="true"
            className={cx(
              "pointer-events-none absolute right-2.5 top-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full",
              "bg-black/65 text-white backdrop-blur-sm border border-white/15",
              "opacity-0 transition-opacity duration-300",
              "[@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:opacity-100"
            )}
          >
            <IconExpand className="h-3.5 w-3.5" />
          </span>

          {/* Caption scrim with AA contrast */}
          {hasCaption && showCaptions !== "never" && (
            <div
              className={cx(
                "pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-3.5 pt-10",
                "bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white",
                showCaptions === "hover" &&
                "translate-y-2 opacity-0 transition-all duration-300 ease-out [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
              )}
            >
              {item.title && (
                <span className="truncate font-sans text-xs font-medium tracking-tight text-white">
                  {item.title}
                </span>
              )}
              {item.caption && (
                <span className="mt-0.5 line-clamp-1 font-sans text-[11px] text-white/75">
                  {item.caption}
                </span>
              )}
            </div>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}

/* ============================================================================
 * 4. LIGHTBOX (Shared layoutId, gestures, zoom/pan, keyboard, filmstrip)
 * ========================================================================== */

interface LightboxProps {
  items: readonly GalleryItem[];
  activeIndex: number;
  direction: number;
  filmstrip: boolean;
  onClose: () => void;
  onSelectIndex: (nextIndex: number, dir: number) => void;
}

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 72 : -72,
    opacity: 0,
    scale: 0.96,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -72 : 72,
    opacity: 0,
    scale: 0.96,
  }),
};

interface FilmstripDockItemProps {
  item: GalleryItem;
  index: number;
  selected: boolean;
  mouseX: MotionValue<number>;
  prefersReduced: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
}

function FilmstripDockItem({
  item,
  index,
  selected,
  mouseX,
  prefersReduced,
  buttonRef,
  onSelect,
}: FilmstripDockItemProps) {
  const localRef = useRef<HTMLButtonElement | null>(null);

  const distanceFromPointer = useTransform(mouseX, (val) => {
    const bounds = localRef.current?.getBoundingClientRect();
    if (!bounds || val === -Infinity) return Infinity;
    return val - (bounds.x + bounds.width / 2);
  });

  const targetSize = useTransform(
    distanceFromPointer,
    [-DOCK_DISTANCE, 0, DOCK_DISTANCE],
    [DOCK_BASE_SIZE, DOCK_MAGNIFIED_SIZE, DOCK_BASE_SIZE]
  );

  const springSize = useSpring(targetSize, DOCK_SPRING);
  const animatedSize = prefersReduced ? DOCK_BASE_SIZE : springSize;

  return (
    <motion.button
      ref={(el) => {
        localRef.current = el;
        buttonRef(el);
      }}
      type="button"
      onClick={onSelect}
      aria-label={`View image ${index + 1}: ${item.alt}`}
      aria-current={selected ? "true" : undefined}
      style={{
        width: animatedSize,
        height: animatedSize,
      }}
      whileTap={prefersReduced ? undefined : { scale: 0.92 }}
      className={cx(
        "relative shrink-0 overflow-hidden rounded-lg transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
        selected
          ? "ring-2 ring-white opacity-100"
          : "opacity-50 hover:opacity-100"
      )}
    >
      <img
        src={item.thumbSrc ?? item.src}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </motion.button>
  );
}

function GalleryLightbox({
  items,
  activeIndex,
  direction,
  filmstrip,
  onClose,
  onSelectIndex,
}: LightboxProps) {
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const filmstripRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasOpenedRef = useRef(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragY = useMotionValue(0);
  const filmstripMouseX = useMotionValue(-Infinity);
  const backdropOpacity = useTransform(dragY, [0, 240], [1, 0.2]);

  const activeItem = items[activeIndex];
  const total = items.length;
  const prevItem = total > 1 ? items[(activeIndex - 1 + total) % total] : null;
  const nextItem = total > 1 ? items[(activeIndex + 1) % total] : null;

  // Reset zoom/pan and dragY when image changes
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    dragY.set(0);
  }, [activeIndex, dragY]);

  // Preload adjacent full-resolution images
  useEffect(() => {
    if (typeof window === "undefined" || total <= 1) return;
    const prevIdx = (activeIndex - 1 + total) % total;
    const nextIdx = (activeIndex + 1) % total;
    [items[prevIdx]?.src, items[nextIdx]?.src].forEach((src) => {
      if (!src) return;
      const img = new window.Image();
      img.src = src;
    });
  }, [activeIndex, items, total]);

  // Auto-scroll active thumbnail into view in filmstrip
  useEffect(() => {
    if (!filmstrip) return;
    const el = filmstripRefs.current[activeIndex];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeIndex, filmstrip, prefersReduced]);

  // Initial focus on close button + focus trap + keyboard navigation
  useEffect(() => {
    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onSelectIndex((activeIndex + 1) % total, 1);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onSelectIndex((activeIndex - 1 + total) % total, -1);
        return;
      }
      if (e.key === "Home") {
        e.preventDefault();
        onSelectIndex(0, -1);
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        onSelectIndex(total - 1, 1);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, onClose, onSelectIndex, total]);

  useEffect(() => {
    hasOpenedRef.current = true;
  }, []);

  const toggleZoom = useCallback(() => {
    setZoom((z) => {
      if (z > 1) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return DOUBLE_TAP_ZOOM;
    });
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) < 4) return;
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Math.max(1, prev - e.deltaY * 0.0025));
      if (next <= 1.02) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return next;
    });
  }, []);

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (zoom > 1) {
        setPan((prev) => ({
          x: Math.max(-240, Math.min(240, prev.x + info.offset.x)),
          y: Math.max(-240, Math.min(240, prev.y + info.offset.y)),
        }));
        return;
      }

      // Vertical drag-to-dismiss
      if (
        info.offset.y > DISMISS_OFFSET_THRESHOLD ||
        info.velocity.y > DISMISS_VELOCITY_THRESHOLD
      ) {
        onClose();
        return;
      }
      dragY.set(0);

      // Horizontal swipe navigation
      if (
        info.offset.x < -SWIPE_OFFSET_THRESHOLD ||
        info.velocity.x < -SWIPE_VELOCITY_THRESHOLD
      ) {
        onSelectIndex((activeIndex + 1) % total, 1);
      } else if (
        info.offset.x > SWIPE_OFFSET_THRESHOLD ||
        info.velocity.x > SWIPE_VELOCITY_THRESHOLD
      ) {
        onSelectIndex((activeIndex - 1 + total) % total, -1);
      }
    },
    [activeIndex, dragY, onClose, onSelectIndex, total, zoom]
  );

  const counterText = `${String(activeIndex + 1).padStart(2, "0")} / ${String(
    total
  ).padStart(2, "0")}`;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title || activeItem.alt}
      className="fixed inset-0 z-50 flex flex-col justify-between select-none"
    >
      {/* Screen-reader live announcement */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {`Image ${activeIndex + 1} of ${total}: ${activeItem.alt}`}
      </div>

      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: prefersReduced ? REDUCED_MOTION_DURATION : 0.28,
        }}
        style={{ opacity: prefersReduced ? undefined : backdropOpacity }}
        onClick={onClose}
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
        aria-hidden="true"
      />

      {/* Top Chrome Bar */}
      <motion.header
        initial={{ opacity: 0, y: prefersReduced ? 0 : -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: prefersReduced ? 0 : -10 }}
        transition={{
          duration: prefersReduced ? REDUCED_MOTION_DURATION : 0.22,
          delay: prefersReduced ? 0 : CHROME_REVEAL_DELAY,
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="relative z-20 flex items-center justify-between px-4 py-3.5 sm:px-6"
      >
        <span className="font-mono text-xs tracking-wider text-white/80 tabular-nums">
          {counterText}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleZoom}
            aria-label={zoom > 1 ? "Reset zoom" : "Zoom in 2x"}
            className="flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 font-mono text-[11px] text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <IconZoomIn className="h-3.5 w-3.5" />
            <span>{zoom > 1 ? `${zoom.toFixed(1)}x` : "1x"}</span>
          </button>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      </motion.header>

      {/* Center Stage */}
      <div
        onWheel={handleWheel}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="relative z-10 flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-14"
      >


        {/* Previous Arrow */}
        {total > 1 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: prefersReduced ? 0 : -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: prefersReduced ? 0 : -8 }}
            transition={{
              duration: prefersReduced ? REDUCED_MOTION_DURATION : 0.22,
              delay: prefersReduced ? 0 : CHROME_REVEAL_DELAY,
            }}
            onClick={() => onSelectIndex((activeIndex - 1 + total) % total, -1)}
            aria-label="Previous image"
            className="absolute left-3 z-20 hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white/90 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:flex md:left-28 lg:left-32"
          >
            <IconChevronLeft className="h-5 w-5" />
          </motion.button>
        )}

        {/* Active Image with Shared Layout + Direction-Aware Cross-Slide */}
        <AnimatePresence custom={direction} mode="popLayout" initial={false}>
          <motion.div
            key={activeItem.id}
            custom={direction}
            variants={prefersReduced ? undefined : slideVariants}
            initial={hasOpenedRef.current ? "enter" : false}
            animate="center"
            exit="exit"
            transition={
              prefersReduced
                ? { duration: REDUCED_MOTION_DURATION }
                : { duration: 0.32, ease: ENTRANCE_EASE }
            }
            drag={zoom > 1 ? true : true}
            dragConstraints={
              zoom > 1 ? { left: -240, right: 240, top: -240, bottom: 240 } : { left: 0, right: 0, top: 0, bottom: 0 }
            }
            dragElastic={zoom > 1 ? 0.15 : 0.45}
            onDrag={(_, info) => {
              if (zoom <= 1 && info.offset.y > 0) {
                dragY.set(info.offset.y);
              }
            }}
            onDragEnd={handleDragEnd}
            onDoubleClick={toggleZoom}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[72vh] max-w-[90vw] items-center justify-center cursor-grab active:cursor-grabbing"
          >
            <motion.div
              layoutId={prefersReduced ? undefined : `gallery-${activeItem.id}`}
              transition={GALLERY_SPRING}
              animate={{
                scale: zoom,
                x: pan.x,
                y: pan.y,
              }}
              className="relative overflow-hidden rounded-xl shadow-2xl"
            >
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                width={activeItem.width}
                height={activeItem.height}
                decoding="async"
                draggable={false}
                className="max-h-[72vh] max-w-[88vw] w-auto h-auto object-contain select-none md:max-w-[70vw]"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Next Arrow */}
        {total > 1 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: prefersReduced ? 0 : 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: prefersReduced ? 0 : 8 }}
            transition={{
              duration: prefersReduced ? REDUCED_MOTION_DURATION : 0.22,
              delay: prefersReduced ? 0 : CHROME_REVEAL_DELAY,
            }}
            onClick={() => onSelectIndex((activeIndex + 1) % total, 1)}
            aria-label="Next image"
            className="absolute right-3 z-20 hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white/90 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:flex md:right-28 lg:right-32"
          >
            <IconChevronRight className="h-5 w-5" />
          </motion.button>
        )}

      </div>

      {/* Bottom Caption + Optional Filmstrip */}
      <motion.footer
        initial={{ opacity: 0, y: prefersReduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: prefersReduced ? 0 : 12 }}
        transition={{
          duration: prefersReduced ? REDUCED_MOTION_DURATION : 0.22,
          delay: prefersReduced ? 0 : CHROME_REVEAL_DELAY,
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="relative z-20 flex flex-col items-center gap-3 px-4 pb-4 pt-2 sm:px-6"
      >
        {(activeItem.title || activeItem.caption) && (
          <div className="pointer-events-none max-w-xl text-center">
            {activeItem.title && (
              <p className="font-sans text-sm font-medium text-white">
                {activeItem.title}
              </p>
            )}
            {activeItem.caption && (
              <p className="mt-0.5 font-sans text-xs text-white/70">
                {activeItem.caption}
              </p>
            )}
          </div>
        )}

        {filmstrip && total > 1 && (
          <div
            role="region"
            aria-label="Gallery thumbnails"
            onClick={(e) => e.stopPropagation()}
            onMouseMove={(e) => {
              if (!prefersReduced) filmstripMouseX.set(e.clientX);
            }}
            onMouseLeave={() => filmstripMouseX.set(-Infinity)}
            className="flex h-[74px] max-w-[244px] sm:max-w-[336px] items-end gap-1.5 overflow-x-auto overflow-y-hidden  px-2.5 pb-2 pt-3  [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {items.map((thumb, idx) => (
              <FilmstripDockItem
                key={thumb.id}
                item={thumb}
                index={idx}
                selected={idx === activeIndex}
                mouseX={filmstripMouseX}
                prefersReduced={Boolean(prefersReduced)}
                buttonRef={(el) => {
                  filmstripRefs.current[idx] = el;
                }}
                onSelect={() =>
                  onSelectIndex(idx, idx >= activeIndex ? 1 : -1)
                }
              />
            ))}
          </div>
        )}
      </motion.footer>
    </div>
  );
}

/* ============================================================================
 * 5. ANIMATED GALLERY (Main component with layout switcher & ref handle)
 * ========================================================================== */

export interface AnimatedGalleryHandle {
  open: (id: string) => void;
  close: () => void;
  next: () => void;
  prev: () => void;
}

export interface AnimatedGalleryProps {
  items: GalleryItem[];
  layout?: GalleryLayoutMode;
  columns?: number | ResponsiveColumns;
  gap?: number;
  radius?: number;
  showCaptions?: CaptionVisibility;
  parallax?: boolean;
  filmstrip?: boolean;
  defaultOpenId?: string;
  onOpen?: (item: GalleryItem) => void;
  onClose?: () => void;
  onLoadMore?: () => void;
  showLayoutSwitcher?: boolean;
  onLayoutChange?: (layout: GalleryLayoutMode) => void;
  className?: string;
}

const LAYOUT_OPTIONS: Array<{ id: GalleryLayoutMode; label: string }> = [
  { id: "masonry", label: "Masonry" },
  { id: "bento", label: "Bento" },
  { id: "uniform", label: "Grid" },
  { id: "justified", label: "Rows" },
];

export const AnimatedGallery = forwardRef<
  AnimatedGalleryHandle,
  AnimatedGalleryProps
>(function AnimatedGallery(
  {
    items,
    layout: controlledLayout,
    columns,
    gap = 12,
    radius = 16,
    showCaptions = "hover",
    parallax = false,
    filmstrip = false,
    defaultOpenId,
    onOpen,
    onClose,
    onLoadMore,
    showLayoutSwitcher = true,
    onLayoutChange,
    className,
  },
  ref
) {
  const galleryId = useId();
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const tileButtonRefs = useRef<Map<string, HTMLButtonElement | null>>(
    new Map()
  );

  const [internalLayout, setInternalLayout] = useState<GalleryLayoutMode>(
    controlledLayout ?? "masonry"
  );
  const activeLayout = controlledLayout ?? internalLayout;

  const [containerWidth, setContainerWidth] = useState<number>(
    DEFAULT_CONTAINER_WIDTH
  );
  const [activeId, setActiveId] = useState<string | null>(
    defaultOpenId ?? null
  );
  const [direction, setDirection] = useState<number>(1);
  const lastOpenedIdRef = useRef<string | null>(null);

  // Measure container width via ResizeObserver (SSR-safe)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const updateWidth = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) setContainerWidth(nextWidth);
    };

    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Infinite scroll sentinel for >200 items
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !onLoadMore ||
      !sentinel ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "320px 0px" }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, [onLoadMore]);

  // Body scroll lock with scrollbar compensation
  useEffect(() => {
    if (!activeId || typeof document === "undefined") return;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [activeId]);

  const activeIndex = useMemo(() => {
    if (!activeId) return -1;
    return items.findIndex((i) => i.id === activeId);
  }, [activeId, items]);

  const handleOpen = useCallback(
    (id: string) => {
      const found = items.find((i) => i.id === id);
      if (!found) return;
      lastOpenedIdRef.current = id;
      setDirection(1);
      setActiveId(id);
      onOpen?.(found);
    },
    [items, onOpen]
  );

  const handleClose = useCallback(() => {
    const returnId = activeId ?? lastOpenedIdRef.current;
    setActiveId(null);
    onClose?.();
    if (returnId) {
      window.requestAnimationFrame(() => {
        tileButtonRefs.current.get(returnId)?.focus();
      });
    }
  }, [activeId, onClose]);

  const handleSelectIndex = useCallback(
    (nextIndex: number, dir: number) => {
      if (items.length === 0) return;
      const wrapped = ((nextIndex % items.length) + items.length) % items.length;
      const nextItem = items[wrapped];
      if (!nextItem) return;
      lastOpenedIdRef.current = nextItem.id;
      setDirection(dir);
      setActiveId(nextItem.id);
    },
    [items]
  );

  useImperativeHandle(
    ref,
    () => ({
      open: handleOpen,
      close: handleClose,
      next: () => {
        if (activeIndex >= 0) {
          handleSelectIndex(activeIndex + 1, 1);
        }
      },
      prev: () => {
        if (activeIndex >= 0) {
          handleSelectIndex(activeIndex - 1, -1);
        }
      },
    }),
    [activeIndex, handleClose, handleOpen, handleSelectIndex]
  );

  const columnCount = useMemo(
    () => resolveColumnCount(containerWidth, columns),
    [containerWidth, columns]
  );

  const masonryColumns = useMemo(
    () =>
      activeLayout === "masonry"
        ? computeMasonryColumns(items, columnCount, gap)
        : [],
    [activeLayout, items, columnCount, gap]
  );

  const bentoItems = useMemo(
    () => (activeLayout === "bento" ? assignBentoTiles(items) : []),
    [activeLayout, items]
  );

  const justifiedRows = useMemo(
    () =>
      activeLayout === "justified"
        ? computeJustifiedRows(items, containerWidth, gap)
        : [],
    [activeLayout, items, containerWidth, gap]
  );

  const setButtonRef = useCallback(
    (id: string) => (el: HTMLButtonElement | null) => {
      if (el) {
        tileButtonRefs.current.set(id, el);
      } else {
        tileButtonRefs.current.delete(id);
      }
    },
    []
  );

  const handleSwitchLayout = (next: GalleryLayoutMode) => {
    if (controlledLayout === undefined) {
      setInternalLayout(next);
    }
    onLayoutChange?.(next);
  };

  return (
    <LayoutGroup id={galleryId}>
      <div
        ref={containerRef}
        className={cx("w-full font-sans text-neutral-900 dark:text-white", className)}
      >
        {/* Segmented Layout Control */}
        {showLayoutSwitcher && (
          <div className="mb-5 flex items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Gallery layout"
              className="inline-flex items-center rounded-full border border-black/10 bg-neutral-100 p-1 dark:border-white/10 dark:bg-neutral-900"
            >
              {LAYOUT_OPTIONS.map((opt) => {
                const selected = activeLayout === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleSwitchLayout(opt.id)}
                    className={cx(
                      "relative rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                      selected
                        ? "text-white dark:text-neutral-950"
                        : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId={`layout-pill-${galleryId}`}
                        transition={
                          prefersReduced
                            ? { duration: REDUCED_MOTION_DURATION }
                            : PILL_SPRING
                        }
                        className="absolute inset-0 rounded-full bg-neutral-950 dark:bg-white"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400">
              {items.length} frames
            </span>
          </div>
        )}

        {/* 1. MASONRY */}
        {activeLayout === "masonry" && (
          <div
            className="grid items-start"
            style={{
              gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              gap,
            }}
          >
            {masonryColumns.map((col, colIdx) => (
              <div
                key={colIdx}
                className="flex flex-col"
                style={{ gap }}
              >
                {col.map(({ item, index }) => (
                  <GalleryTile
                    key={item.id}
                    item={item}
                    index={index}
                    columnCount={columnCount}
                    radius={radius}
                    showCaptions={showCaptions}
                    parallax={parallax}
                    isActive={activeId === item.id}
                    aspectRatio={`${item.width} / ${item.height}`}
                    buttonRef={setButtonRef(item.id)}
                    onOpen={handleOpen}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* 2. BENTO */}
        {activeLayout === "bento" && (
          <div
            className="grid grid-flow-dense"
            style={{
              gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              gridAutoRows: `${Math.max(120, Math.round(containerWidth / Math.max(2, columnCount) * 0.72))}px`,
              gap,
            }}
          >
            {bentoItems.map(({ item, index, colSpan, rowSpan }) => {
              const clampedCol = Math.min(colSpan, columnCount);
              return (
                <GalleryTile
                  key={item.id}
                  item={item}
                  index={index}
                  columnCount={columnCount}
                  radius={radius}
                  showCaptions={showCaptions}
                  parallax={parallax}
                  isActive={activeId === item.id}
                  style={{
                    gridColumn: `span ${clampedCol} / span ${clampedCol}`,
                    gridRow: `span ${rowSpan} / span ${rowSpan}`,
                  }}
                  buttonRef={setButtonRef(item.id)}
                  onOpen={handleOpen}
                />
              );
            })}
          </div>
        )}

        {/* 3. UNIFORM */}
        {activeLayout === "uniform" && (
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              gap,
            }}
          >
            {items.map((item, index) => (
              <GalleryTile
                key={item.id}
                item={item}
                index={index}
                columnCount={columnCount}
                radius={radius}
                showCaptions={showCaptions}
                parallax={parallax}
                isActive={activeId === item.id}
                aspectRatio="4 / 5"
                buttonRef={setButtonRef(item.id)}
                onOpen={handleOpen}
              />
            ))}
          </div>
        )}

        {/* 4. JUSTIFIED */}
        {activeLayout === "justified" && (
          <div className="flex flex-col" style={{ gap }}>
            {justifiedRows.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className="flex flex-nowrap items-stretch"
                style={{ gap, height: row.height }}
              >
                {row.items.map(({ item, index, width, height }) => (
                  <GalleryTile
                    key={item.id}
                    item={item}
                    index={index}
                    columnCount={row.items.length}
                    radius={radius}
                    showCaptions={showCaptions}
                    parallax={parallax}
                    isActive={activeId === item.id}
                    style={{ width, height, flexShrink: 0 }}
                    buttonRef={setButtonRef(item.id)}
                    onOpen={handleOpen}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Infinite scroll sentinel */}
        {onLoadMore && (
          <div ref={sentinelRef} className="h-4 w-full" aria-hidden="true" />
        )}

        {/* Lightbox Overlay */}
        <AnimatePresence>
          {activeIndex >= 0 && (
            <GalleryLightbox
              items={items}
              activeIndex={activeIndex}
              direction={direction}
              filmstrip={filmstrip}
              onClose={handleClose}
              onSelectIndex={handleSelectIndex}
            />
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
});

/* ============================================================================
 * 6. DEMO (AnimatedGalleryDemo — 24 curated aspect-varied photographs)
 * ========================================================================== */

const DEMO_SPECS: Array<{
  picsumId: number;
  w: number;
  h: number;
  title: string;
  caption: string;
}> = [
    { picsumId: 10, w: 1200, h: 1600, title: "Alpine Pine", caption: "Morning mist over conifer ridges" },
    { picsumId: 11, w: 1600, h: 1067, title: "Valley Stream", caption: "Glacial meltwater in granite basin" },
    { picsumId: 15, w: 1200, h: 1200, title: "Cascade", caption: "Basalt cliffside waterfall" },
    { picsumId: 20, w: 1600, h: 1067, title: "Drafting Table", caption: "Analog notebooks & brass calipers" },
    { picsumId: 24, w: 1200, h: 1600, title: "Folio IV", caption: "Archival paper texture study" },
    { picsumId: 28, w: 1600, h: 1000, title: "Cedar Canopy", caption: "Filtered noon light in old growth" },
    { picsumId: 37, w: 1200, h: 1500, title: "Tidepool", caption: "Low tide reflections on basalt" },
    { picsumId: 42, w: 1400, h: 1400, title: "Espresso Bar", caption: "Quiet counter before opening" },
    { picsumId: 48, w: 1600, h: 1067, title: "Workstation", caption: "Monochrome aluminum & glass" },
    { picsumId: 54, w: 1200, h: 1600, title: "Ridge Line", caption: "High altitude limestone crest" },
    { picsumId: 60, w: 1600, h: 1067, title: "Studio Desk", caption: "Warm tungsten lamp on oak" },
    { picsumId: 65, w: 1200, h: 1200, title: "Golden Hour", caption: "Backlit meadow grasses" },
    { picsumId: 76, w: 1200, h: 1600, title: "Timber Pier", caption: "Weathered pilings at dusk" },
    { picsumId: 84, w: 1600, h: 1067, title: "Suspension", caption: "Steel cables in coastal fog" },
    { picsumId: 96, w: 1400, h: 1400, title: "Console", caption: "Tactile switches and matte plastic" },
    { picsumId: 103, w: 1600, h: 1067, title: "Pasture", caption: "Open horizon after summer rain" },
    { picsumId: 110, w: 1200, h: 1600, title: "Salt Flats", caption: "Distant storm cells on the plain" },
    { picsumId: 119, w: 1600, h: 1067, title: "Keyboard", caption: "Precision anodized enclosure" },
    { picsumId: 128, w: 1200, h: 1500, title: "Fjord", caption: "Mirror water below steep scree" },
    { picsumId: 137, w: 1400, h: 1400, title: "Concrete", caption: "Brutalist stairwell geometry" },
    { picsumId: 145, w: 1600, h: 1067, title: "Turntable", caption: "Brushed steel tonearm detail" },
    { picsumId: 152, w: 1200, h: 1600, title: "Botanical", caption: "Deep indigo petals in macro" },
    { picsumId: 164, w: 1600, h: 1067, title: "Harbor", caption: "Calm canal reflections at dawn" },
    { picsumId: 175, w: 1200, h: 1200, title: "Chronograph", caption: "Mechanical movement & dial" },
  ];

export const DEMO_GALLERY_ITEMS: GalleryItem[] = DEMO_SPECS.map((spec, i) => {
  const thumbW = Math.round(spec.w * 0.45);
  const thumbH = Math.round(spec.h * 0.45);
  return {
    id: `frame-${i + 1}`,
    src: `https://picsum.photos/id/${spec.picsumId}/${spec.w}/${spec.h}`,
    thumbSrc: `https://picsum.photos/id/${spec.picsumId}/${thumbW}/${thumbH}`,
    alt: `${spec.title} — ${spec.caption}`,
    width: spec.w,
    height: spec.h,
    title: spec.title,
    caption: spec.caption,
  };
});

export function AnimatedGalleryDemo({ className }: { className?: string }) {
  const [layout, setLayout] = useState<GalleryLayoutMode>("masonry");
  const [gap, setGap] = useState<number>(12);
  const [showCaptions, setShowCaptions] = useState<CaptionVisibility>("hover");
  const [parallax, setParallax] = useState<boolean>(false);
  const [filmstrip, setFilmstrip] = useState<boolean>(true);
  const [replayKey, setReplayKey] = useState<number>(0);

  return (
    <div className={cx("w-full space-y-5", className)}>
      {/* Monochrome Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-neutral-50/80 p-3 dark:border-white/10 dark:bg-neutral-900/60">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
            <span>GAP</span>
            <input
              type="range"
              min={4}
              max={24}
              step={4}
              value={gap}
              onChange={(e) => setGap(Number(e.target.value))}
              className="w-20 accent-neutral-900 dark:accent-white"
            />
            <span className="w-7 text-right tabular-nums">{gap}px</span>
          </label>

          <label className="flex items-center gap-1.5 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
            <span>CAPTIONS</span>
            <select
              value={showCaptions}
              onChange={(e) =>
                setShowCaptions(e.target.value as CaptionVisibility)
              }
              className="rounded-lg border border-black/10 bg-white px-2 py-1 text-[11px] text-neutral-900 dark:border-white/15 dark:bg-neutral-950 dark:text-white"
            >
              <option value="hover">Hover</option>
              <option value="always">Always</option>
              <option value="never">Never</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setParallax((p) => !p)}
            aria-pressed={parallax}
            className={cx(
              "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
              parallax
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                : "border-black/10 bg-white text-neutral-600 hover:text-neutral-950 dark:border-white/15 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            Parallax: {parallax ? "On" : "Off"}
          </button>

          <button
            type="button"
            onClick={() => setFilmstrip((f) => !f)}
            aria-pressed={filmstrip}
            className={cx(
              "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
              filmstrip
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                : "border-black/10 bg-white text-neutral-600 hover:text-neutral-950 dark:border-white/15 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            Filmstrip: {filmstrip ? "On" : "Off"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="rounded-full border border-black/15 bg-white px-3.5 py-1 font-sans text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-white/15 dark:bg-neutral-950 dark:text-white dark:hover:bg-neutral-800"
        >
          Replay entrance
        </button>
      </div>

      <AnimatedGallery
        key={replayKey}
        items={DEMO_GALLERY_ITEMS}
        layout={layout}
        onLayoutChange={setLayout}
        gap={gap}
        showCaptions={showCaptions}
        parallax={parallax}
        filmstrip={filmstrip}
      />
    </div>
  );
}

export default AnimatedGallery;
