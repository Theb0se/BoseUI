"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MasonryItem {
  id: string;
  title: string;
  category: string;
  subtitle?: string;
  aspect?: "tall" | "square" | "wide";
  accent?: string;
}

export interface MasonryLightboxGridProps {
  items?: MasonryItem[];
  className?: string;
}

const DEFAULT_ITEMS: MasonryItem[] = [
  { id: "1", title: "Monolith Grid", category: "Layout", subtitle: "12-column editorial rhythm", aspect: "tall", accent: "from-neutral-900 to-neutral-700" },
  { id: "2", title: "Spring Tokens", category: "Motion", subtitle: "Stiffness 380 / Damping 28", aspect: "square", accent: "from-rose-600 to-rose-400" },
  { id: "3", title: "Geist Pairing", category: "Type", subtitle: "Tight display tracking", aspect: "square", accent: "from-zinc-800 to-zinc-600" },
  { id: "4", title: "Tactile Switch", category: "Motion", subtitle: "Shared layout indicator", aspect: "tall", accent: "from-stone-800 to-stone-600" },
  { id: "5", title: "Hairline Rules", category: "Layout", subtitle: "Subtle structural dividers", aspect: "square", accent: "from-slate-800 to-slate-600" },
  { id: "6", title: "Tabular Numerals", category: "Type", subtitle: "Stable live readouts", aspect: "square", accent: "from-neutral-800 to-neutral-500" },
];

export function MasonryLightboxGrid({
  items = DEFAULT_ITEMS,
  className,
}: MasonryLightboxGridProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const tabId = useId();
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map((i) => i.category)))],
    [items]
  );

  const visibleItems = useMemo(
    () =>
      activeCategory === "All"
        ? items
        : items.filter((item) => item.category === activeCategory),
    [activeCategory, items]
  );

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId]);

  return (
    <div className={cn("w-full max-w-2xl space-y-4", className)}>
      {/* Filter tabs */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter gallery items">
        {categories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "relative rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                active
                  ? "text-white dark:text-neutral-950"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {active && (
                <motion.span
                  layoutId={`masonry-filter-${tabId}`}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 -z-10 rounded-full bg-neutral-950 dark:bg-white"
                />
              )}
              {cat}
            </button>
          );
        })}
      </div>

      {/* Responsive layout-animated grid */}
      <motion.div layout className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visibleItems.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              onClick={() => setSelectedId(item.id)}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 30 }
              }
              className={cn(
                "group relative flex flex-col justify-end overflow-hidden rounded-xl border border-black/10 bg-gradient-to-br p-4 text-left text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-white/10",
                item.accent ?? "from-neutral-900 to-neutral-700",
                item.aspect === "tall" ? "row-span-2 min-h-[210px]" : "min-h-[112px]"
              )}
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-white/70">
                {item.category}
              </span>
              <span className="mt-0.5 text-sm font-semibold tracking-tight">
                {item.title}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Lightbox modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "relative flex h-72 w-full max-w-md flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-white shadow-2xl",
                selectedItem.accent ?? "from-neutral-900 to-neutral-700"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-xs uppercase tracking-wider text-white/75">
                  {selectedItem.category}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close lightbox"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{selectedItem.title}</h3>
                {selectedItem.subtitle && (
                  <p className="mt-1 text-sm text-white/80">{selectedItem.subtitle}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MasonryLightboxGrid;
