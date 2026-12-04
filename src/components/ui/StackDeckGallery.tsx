"use client";

import React, { useCallback, useId, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";

/* ============================================================================
 * TUNING CONSTANTS
 * ========================================================================== */

export const DECK_SPRING = {
  type: "spring" as const,
  stiffness: 280,
  damping: 26,
  mass: 0.85,
};

export const DECK_SWIPE_OFFSET = 90;
export const DECK_SWIPE_VELOCITY = 420;
export const DECK_MAX_VISIBLE = 5;
const CARD_ROTATIONS = [-4.5, 3.2, -2.1, 4.1, -3.4, 2.5];

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface StackDeckItem {
  id: string;
  src: string;
  thumbSrc?: string;
  alt: string;
  width: number;
  height: number;
  title?: string;
  caption?: string;
}

export interface StackDeckGalleryProps {
  items: StackDeckItem[];
  defaultView?: "deck" | "spread";
  onActiveChange?: (item: StackDeckItem, index: number) => void;
  className?: string;
}

/* ============================================================================
 * ICONS
 * ========================================================================== */

function IconChevronLeft({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M10 3.5L5.5 8 10 12.5" />
    </svg>
  );
}

function IconChevronRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 3.5L10.5 8 6 12.5" />
    </svg>
  );
}

function IconGrid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" />
      <rect x="9" y="2.5" width="4.5" height="4.5" rx="1" />
      <rect x="2.5" y="9" width="4.5" height="4.5" rx="1" />
      <rect x="9" y="9" width="4.5" height="4.5" rx="1" />
    </svg>
  );
}

function IconLayers({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8 2.5L14 5.8 8 9.1 2 5.8 8 2.5z" />
      <path d="M2 8.5l6 3.3 6-3.3" />
      <path d="M2 11.2l6 3.3 6-3.3" />
    </svg>
  );
}

/* ============================================================================
 * STACK DECK GALLERY
 * ========================================================================== */

export function StackDeckGallery({
  items,
  defaultView = "deck",
  onActiveChange,
  className,
}: StackDeckGalleryProps) {
  const deckId = useId();
  const prefersReduced = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [view, setView] = useState<"deck" | "spread">(defaultView);
  const [exitDir, setExitDir] = useState<number>(1);

  const total = items.length;
  const activeItem = items[activeIndex];

  const step = useCallback(
    (dir: 1 | -1) => {
      if (total <= 1) return;
      setExitDir(dir);
      setActiveIndex((prev) => {
        const next = (prev + dir + total) % total;
        const nextItem = items[next];
        if (nextItem) onActiveChange?.(nextItem, next);
        return next;
      });
    },
    [items, onActiveChange, total]
  );

  const jumpTo = useCallback(
    (idx: number) => {
      const wrapped = ((idx % total) + total) % total;
      setActiveIndex(wrapped);
      setView("deck");
      const target = items[wrapped];
      if (target) onActiveChange?.(target, wrapped);
    },
    [items, onActiveChange, total]
  );

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (
      info.offset.x < -DECK_SWIPE_OFFSET ||
      info.velocity.x < -DECK_SWIPE_VELOCITY
    ) {
      step(1);
    } else if (
      info.offset.x > DECK_SWIPE_OFFSET ||
      info.velocity.x > DECK_SWIPE_VELOCITY
    ) {
      step(-1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  if (total === 0) return null;

  const counterText = `${String(activeIndex + 1).padStart(2, "0")} / ${String(
    total
  ).padStart(2, "0")}`;

  // Order visible cards from front (depth 0) to back
  const visibleCount = Math.min(DECK_MAX_VISIBLE, total);
  const stackCards = Array.from({ length: visibleCount }, (_, depth) => {
    const idx = (activeIndex + depth) % total;
    return { item: items[idx], idx, depth };
  }).reverse();

  return (
    <LayoutGroup id={deckId}>
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        role="region"
        aria-label="Stack deck photo gallery"
        className={cx(
          "w-full font-sans text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-2xl dark:text-white dark:focus-visible:ring-white",
          className
        )}
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {`Card ${activeIndex + 1} of ${total}: ${activeItem?.alt ?? ""}`}
        </div>

        {/* Monochrome Header Bar */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
              {counterText}
            </span>
            {activeItem?.title && view === "deck" && (
              <span className="hidden text-xs font-medium text-neutral-800 sm:inline dark:text-neutral-200">
                · {activeItem.title}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {view === "deck" && total > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous card"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-black dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <IconChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next card"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-black dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <IconChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setView((v) => (v === "deck" ? "spread" : "deck"))}
              aria-pressed={view === "spread"}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 bg-neutral-100 px-3 text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-200 dark:border-white/15 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800"
            >
              {view === "deck" ? (
                <>
                  <IconGrid className="h-3.5 w-3.5" />
                  <span>Spread</span>
                </>
              ) : (
                <>
                  <IconLayers className="h-3.5 w-3.5" />
                  <span>Deck</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* DECK VIEW */}
        {view === "deck" ? (
          <div className="relative mx-auto flex h-[390px] w-full max-w-[320px] items-center justify-center sm:h-[430px] sm:max-w-[360px]">
            <AnimatePresence initial={false} mode="popLayout">
              {stackCards.map(({ item, idx, depth }) => {
                const isTop = depth === 0;
                const tilt = prefersReduced
                  ? 0
                  : depth === 0
                    ? 0
                    : CARD_ROTATIONS[idx % CARD_ROTATIONS.length];
                const scale = 1 - depth * 0.045;
                const yOffset = depth * 10;

                return (
                  <motion.div
                    key={item.id}
                    layoutId={prefersReduced ? undefined : `deck-card-${item.id}`}
                    style={{
                      zIndex: visibleCount - depth,
                    }}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : {
                            scale: 0.9,
                            y: 28,
                            opacity: 0,
                          }
                    }
                    animate={{
                      scale,
                      y: yOffset,
                      rotate: tilt,
                      opacity: 1 - depth * 0.12,
                    }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : {
                            x: exitDir * 240,
                            rotate: exitDir * 14,
                            opacity: 0,
                            scale: 0.92,
                          }
                    }
                    transition={
                      prefersReduced ? { duration: 0.18 } : DECK_SPRING
                    }
                    drag={isTop ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.6}
                    onDragEnd={isTop ? handleDragEnd : undefined}
                    whileDrag={prefersReduced ? undefined : { scale: 1.02 }}
                    onClick={() => {
                      if (isTop) step(1);
                    }}
                    className={cx(
                      "absolute inset-0 overflow-hidden rounded-2xl border border-black/10 bg-neutral-100 shadow-xl dark:border-white/15 dark:bg-neutral-900",
                      isTop
                        ? "cursor-grab active:cursor-grabbing"
                        : "pointer-events-none"
                    )}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover select-none"
                    />
                    {(item.title || item.caption) && (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-12 text-white">
                        {item.title && (
                          <p className="text-sm font-medium">{item.title}</p>
                        )}
                        {item.caption && (
                          <p className="mt-0.5 text-xs text-white/75">
                            {item.caption}
                          </p>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          /* SPREAD GRID VIEW */
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <motion.button
                  key={item.id}
                  layoutId={prefersReduced ? undefined : `deck-card-${item.id}`}
                  transition={prefersReduced ? { duration: 0.18 } : DECK_SPRING}
                  type="button"
                  onClick={() => jumpTo(idx)}
                  aria-label={`Select card ${idx + 1}: ${item.alt}`}
                  className={cx(
                    "group relative aspect-[4/5] overflow-hidden rounded-xl border bg-neutral-100 text-left dark:bg-neutral-900",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
                    isCurrent
                      ? "border-neutral-900 ring-2 ring-neutral-900/30 dark:border-white dark:ring-white/30"
                      : "border-black/10 dark:border-white/10"
                  )}
                >
                  <img
                    src={item.thumbSrc ?? item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]"
                  />
                  {item.title && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5 pt-7 text-white">
                      <p className="truncate text-xs font-medium">{item.title}</p>
                    </div>
                  )}
                </motion.button>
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

const DECK_DEMO_ITEMS: StackDeckItem[] = [
  { id: "dk-1", src: "https://picsum.photos/id/10/900/1125", alt: "Morning mist over pine ridge", width: 900, height: 1125, title: "Alpine Pine", caption: "01 · Ridge study" },
  { id: "dk-2", src: "https://picsum.photos/id/24/900/1125", alt: "Archival paper texture", width: 900, height: 1125, title: "Folio IV", caption: "02 · Studio print" },
  { id: "dk-3", src: "https://picsum.photos/id/37/900/1125", alt: "Low tide reflections", width: 900, height: 1125, title: "Tidepool", caption: "03 · Coastal basalt" },
  { id: "dk-4", src: "https://picsum.photos/id/54/900/1125", alt: "Limestone crest", width: 900, height: 1125, title: "Ridge Line", caption: "04 · High altitude" },
  { id: "dk-5", src: "https://picsum.photos/id/76/900/1125", alt: "Weathered timber pier", width: 900, height: 1125, title: "Timber Pier", caption: "05 · Dusk horizon" },
  { id: "dk-6", src: "https://picsum.photos/id/110/900/1125", alt: "Storm cells over salt flats", width: 900, height: 1125, title: "Salt Flats", caption: "06 · Open plain" },
  { id: "dk-7", src: "https://picsum.photos/id/128/900/1125", alt: "Mirror fjord water", width: 900, height: 1125, title: "Fjord", caption: "07 · Steep scree" },
  { id: "dk-8", src: "https://picsum.photos/id/152/900/1125", alt: "Indigo petals macro", width: 900, height: 1125, title: "Botanical", caption: "08 · Macro frame" },
];

export function StackDeckGalleryDemo({ className }: { className?: string }) {
  return (
    <div className={cx("w-full space-y-3", className)}>
      <StackDeckGallery items={DECK_DEMO_ITEMS} />
      <p className="text-center font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
        Drag or flick the top card · Toggle Spread to fan out the pile
      </p>
    </div>
  );
}

export default StackDeckGallery;
