"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ShoppingBag, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProductVariant {
  id: string;
  name: string;
  swatch: string;
  surface: string;
  accent: string;
  price?: string;
}

export interface ProductShowcaseCardProps {
  title?: string;
  subtitle?: string;
  price?: string;
  rating?: number;
  variants?: ProductVariant[];
  onAdd?: (variant: ProductVariant) => void;
  className?: string;
}

const DEFAULT_VARIANTS: ProductVariant[] = [
  {
    id: "slate",
    name: "Slate",
    swatch: "#334155",
    surface: "from-slate-200 via-slate-100 to-slate-50 dark:from-slate-900 dark:via-slate-800/80 dark:to-slate-950",
    accent: "#475569",
  },
  {
    id: "sand",
    name: "Sand",
    swatch: "#c2a878",
    surface: "from-amber-100 via-stone-100 to-orange-50 dark:from-stone-900 dark:via-amber-950/40 dark:to-neutral-950",
    accent: "#b48a4f",
  },
  {
    id: "sage",
    name: "Sage",
    swatch: "#5f7d68",
    surface: "from-emerald-100 via-teal-50 to-stone-50 dark:from-emerald-950/60 dark:via-neutral-900 dark:to-neutral-950",
    accent: "#4f6d58",
  },
  {
    id: "rose",
    name: "Clay",
    swatch: "#b86b62",
    surface: "from-rose-100 via-orange-50 to-stone-50 dark:from-rose-950/50 dark:via-neutral-900 dark:to-neutral-950",
    accent: "#a85c54",
  },
];

export function ProductShowcaseCard({
  title = "Studio Desk Lamp",
  subtitle = "Anodized aluminum · 3000K dimmable",
  price = "$148",
  rating = 4.9,
  variants = DEFAULT_VARIANTS,
  onAdd,
  className,
}: ProductShowcaseCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const safeVariants = variants.length > 0 ? variants : DEFAULT_VARIANTS;
  const [selectedId, setSelectedId] = useState(safeVariants[0].id);
  const [added, setAdded] = useState(false);

  const active = safeVariants.find((v) => v.id === selectedId) ?? safeVariants[0];

  const handleAdd = () => {
    setAdded(true);
    onAdd?.(active);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article
      className={cn(
        "flex w-full max-w-xs flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      {/* Variant visual stage */}
      <div className="relative h-48 overflow-hidden border-b border-neutral-100 dark:border-neutral-800">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "flex h-full w-full items-center justify-center bg-gradient-to-br",
              active.surface
            )}
          >
            {/* Minimal geometric lamp silhouette */}
            <svg
              viewBox="0 0 120 120"
              className="h-32 w-32 drop-shadow-sm"
              aria-hidden="true"
            >
              <ellipse cx="60" cy="100" rx="28" ry="6" fill="currentColor" className="text-black/10 dark:text-black/40" />
              <rect x="44" y="92" width="32" height="7" rx="3.5" fill={active.accent} />
              <rect x="57" y="48" width="6" height="46" rx="3" fill={active.accent} opacity="0.88" />
              <path
                d="M34 50 C34 32 46 22 60 22 C74 22 86 32 86 50 Z"
                fill={active.swatch}
              />
              <ellipse cx="60" cy="50" rx="26" ry="4" fill="#fff7e6" opacity="0.85" />
            </svg>
          </motion.div>
        </AnimatePresence>

        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-neutral-800 shadow-xs backdrop-blur-sm dark:bg-neutral-900/90 dark:text-neutral-200">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
          <span className="tabular-nums">{rating.toFixed(1)}</span>
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
              {title}
            </h3>
            <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
              {subtitle}
            </p>
          </div>
          <span className="shrink-0 text-sm font-semibold tabular-nums text-neutral-950 dark:text-white">
            {active.price ?? price}
          </span>
        </div>

        {/* Swatch selector */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2" role="radiogroup" aria-label="Color finish">
            {safeVariants.map((variant) => {
              const isSelected = variant.id === active.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={variant.name}
                  onClick={() => setSelectedId(variant.id)}
                  className={cn(
                    "relative flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
                    isSelected ? "ring-2 ring-neutral-900 ring-offset-2 dark:ring-white dark:ring-offset-[#0d0d0f]" : "ring-1 ring-black/10 dark:ring-white/15"
                  )}
                >
                  <span
                    className="h-full w-full rounded-full"
                    style={{ backgroundColor: variant.swatch }}
                  />
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {active.name}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={cn(
            "inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
            added
              ? "bg-emerald-600 text-white"
              : "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          )}
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{added ? `Added (${active.name})` : "Add to bag"}</span>
        </button>
      </div>
    </article>
  );
}

export default ProductShowcaseCard;
