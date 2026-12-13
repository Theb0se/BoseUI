"use client";

import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import posthog from "posthog-js";
import { motion, useReducedMotion } from "framer-motion";
import {
  Search,
  Check,
  Terminal,
  LayoutGrid,
  X,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
  SlidersHorizontal,
  Flame,
  MousePointerClick,
  Compass,
  Type,
  Layers,
  Laptop,
  Images,
  Database,
  Wrench,
  Cpu,
} from "lucide-react";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import {
  COMPONENT_CATEGORIES,
  type ComponentCategory,
} from "@/types/component";
import { isBlock } from "@/lib/blocks";
import { cn, copyToClipboard } from "@/lib/utils";
import { buildCollectionPageSchema, buildBreadcrumbSchema } from "@/lib/schema";
import { SITE_CONFIG } from "@/config/site";
import { MorphingChevronArrow } from "@/components/directory/MorphingChevronArrow";

type SortOption = "featured" | "name-asc" | "newest" | "props-desc";
type CategoryFilter = ComponentCategory | "All" | "Featured";

const CATEGORY_ICON_MAP: Record<
  ComponentCategory,
  React.ComponentType<{ className?: string }>
> = {
  Motion: Flame,
  Buttons: MousePointerClick,
  Cards: LayoutGrid,
  Navigation: Compass,
  Text: Type,
  Backgrounds: Sparkles,
  Overlays: Layers,
  Inputs: SlidersHorizontal,
  Mockups: Laptop,
  Gallery: Images,
  Widgets: Cpu,
  Fullstack: Database,
  "Build Tools": Wrench,
};

const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

interface CategoryPillProps {
  label: string;
  selected: boolean;
  reduceMotion: boolean;
  icon?: React.ReactNode;
  onSelect: () => void;
}

function CategoryPill({
  label,
  selected,
  reduceMotion,
  icon,
  onSelect,
}: CategoryPillProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "relative inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
        selected
          ? "border-transparent font-semibold text-white dark:text-black"
          : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white"
      )}
    >
      {selected &&
        (reduceMotion ? (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-xl bg-neutral-900 dark:bg-white"
          />
        ) : (
          <motion.span
            layoutId="components-category-pill"
            transition={{ type: "spring", stiffness: 500, damping: 36 }}
            aria-hidden="true"
            className="absolute inset-0 rounded-xl bg-neutral-900 dark:bg-white"
          />
        ))}
      {icon && <span className="relative z-10 inline-flex">{icon}</span>}
      <span className="relative z-10">{label}</span>
    </button>
  );
}

export default function ComponentsDirectoryPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [focusedSlug, setFocusedSlug] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  // Respect ?category=... links (e.g. from the homepage category grid)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const param = new URLSearchParams(window.location.search).get("category");
    if (!param) return;
    if (param === "All" || param === "Featured") {
      setSelectedCategory(param);
      return;
    }
    const matched = COMPONENT_CATEGORIES.find(
      (cat) => cat.toLowerCase() === param.toLowerCase()
    );
    if (matched) {
      setSelectedCategory(matched);
    }
  }, []);

  // Keyboard shortcut: press '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter out composite blocks while keeping all kinetic primitives
  const uiComponents = useMemo(() => {
    return CATALOG_INDEX.filter((comp) => !isBlock(comp.slug));
  }, []);

  // Visible categories for UI components
  const availableCategories = useMemo(() => {
    return COMPONENT_CATEGORIES.filter((cat) =>
      uiComponents.some((comp) => comp.category === cat)
    );
  }, [uiComponents]);

  const filteredComponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = uiComponents.filter((comp) => {
      const matchesCategory =
        selectedCategory === "All"
          ? true
          : selectedCategory === "Featured"
            ? comp.featured === true
            : comp.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        comp.title.toLowerCase().includes(q) ||
        comp.slug.toLowerCase().includes(q) ||
        comp.description.toLowerCase().includes(q) ||
        comp.tagline.toLowerCase().includes(q) ||
        comp.category.toLowerCase().includes(q) ||
        comp.badges.some((b) => b.toLowerCase().includes(q)) ||
        (comp.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });

    // Sorting
    return matches.sort((a, b) => {
      if (sortBy === "featured") {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "name-asc") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "newest") {
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      }
      if (sortBy === "props-desc") {
        return b.badges.length - a.badges.length;
      }
      return 0;
    });
  }, [uiComponents, selectedCategory, searchQuery, sortBy]);

  const handleCopyCli = useCallback(
    async (e: React.MouseEvent, slug: string, cliCommand: string) => {
      e.preventDefault();
      e.stopPropagation();
      const ok = await copyToClipboard(cliCommand);
      if (ok) {
        posthog.capture("cli_command_copied", {
          slug,
          source: "ComponentsDirectoryPage",
        });
        setCopiedSlug(slug);
        setTimeout(() => setCopiedSlug(null), 1800);
      }
    },
    []
  );

  const jsonLd = useMemo(
    () => [
      buildCollectionPageSchema({
        name: "Components Directory",
        description:
          "Copy-paste animated React UI components built with Framer Motion, Tailwind CSS, and TypeScript.",
        path: "/components",
        numberOfItems: uiComponents.length,
      }),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Components", path: "/components" },
      ]),
    ],
    [uiComponents.length]
  );

  const activeSlug = hoveredSlug ?? focusedSlug;
  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-6 pb-6 lg:flex-row lg:items-end">
        <div>
          {/* Top Metric Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500 dark:bg-rose-400" />
              <span>BoseUI v2</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
              <span>{uiComponents.length} Primitives</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
              <span>TypeScript Strict</span>
            </span>
          </div>

          <h1 className="mt-4 font-sans text-3xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-5xl">
            Components Directory
          </h1>

          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-[15px]">
            Copy-paste animated UI components built with Framer Motion, Tailwind
            CSS, and TypeScript. Test them live, copy the shadcn CLI command, or
            inspect source code.
          </p>
        </div>
      </div>

      {/* Control Bar: Search + Sort + View */}
      <div className="flex flex-col gap-2.5 border-b border-neutral-100 pb-6 dark:border-neutral-800/80 sm:flex-row sm:items-center">
        {/* Search Input with Keyboard Shortcut */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-500 dark:text-rose-400" />
          <input
            ref={searchInputRef}
            type="text"
            data-primary-search="true"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search components or badges..."
            aria-label="Search components"
            className="h-10 w-full rounded-xl border border-neutral-200/80 bg-neutral-50/50 pl-10 pr-14 text-xs text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-neutral-600 dark:focus:bg-neutral-900"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchQuery("");
                searchInputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-500">
              /
            </kbd>
          )}
        </div>

        {/* Sort + Result Count */}
        <div className="flex flex-wrap items-center gap-2 sm:contents">
          {/* Sort Dropdown */}
          <div className="relative shrink-0">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort components"
              className="h-10 appearance-none rounded-xl border border-neutral-200 bg-white pl-3.5 pr-8 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-700 dark:focus:border-white"
            >
              <option value="featured">Featured First</option>
              <option value="name-asc">Alphabetical (A-Z)</option>
              <option value="newest">Newest Added</option>
              <option value="props-desc">Most Configurable</option>
            </select>
            <ArrowUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          </div>

          {/* Result Count */}
          <span
            aria-live="polite"
            className="ml-auto font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400"
          >
            {filteredComponents.length}{" "}
            {filteredComponents.length === 1 ? "component" : "components"}
          </span>
        </div>
      </div>

      {/* Category Filter Pills Bar */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <CategoryPill
            label={`All (${uiComponents.length})`}
            selected={selectedCategory === "All"}
            reduceMotion={shouldReduceMotion}
            onSelect={() => setSelectedCategory("All")}
          />

          <CategoryPill
            label="Featured"
            selected={selectedCategory === "Featured"}
            reduceMotion={shouldReduceMotion}
            icon={<Sparkles className="h-3 w-3 text-amber-500" />}
            onSelect={() => setSelectedCategory("Featured")}
          />

          {availableCategories.map((category) => (
            <CategoryPill
              key={category}
              label={category}
              selected={selectedCategory === category}
              reduceMotion={shouldReduceMotion}
              onSelect={() => setSelectedCategory(category)}
            />
          ))}
        </div>
      </div>

      {/* Main Results Showcase */}
      {filteredComponents.length === 0 ? (
        /* Empty State */
        <div className="mt-12 flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-neutral-50/50 p-10 text-center dark:border-neutral-800 dark:bg-neutral-950/50">
          <SlidersHorizontal className="h-8 w-8 text-neutral-400 dark:text-neutral-600" />
          <h2 className="mt-3.5 text-base font-semibold text-neutral-900 dark:text-white">
            No components found matching &ldquo;{searchQuery}&rdquo;
          </h2>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Try searching for terms like &ldquo;button&rdquo;, &ldquo;card&rdquo;,
            &ldquo;dialog&rdquo;, or &ldquo;dock&rdquo;, or reset your active filters.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        </div>
      ) : (
        /* Animated Component List View */
        <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white dark:border-neutral-800/90 dark:bg-[#0d0d0f]">
          <ul
            key={`${selectedCategory}-${sortBy}`}
            onMouseLeave={() => setHoveredSlug(null)}
            className="divide-y divide-neutral-100 dark:divide-neutral-800/70"
          >
            {filteredComponents.map((comp, idx) => {
              const isCopied = copiedSlug === comp.slug;
              const isActive = activeSlug === comp.slug;
              const isNew = comp.badges.includes("New");
              const techBadges = comp.badges
                .filter((b) => b !== "New")
                .slice(0, 2);
              const CategoryIcon = CATEGORY_ICON_MAP[comp.category] ?? Layers;
              const animateEntrance = !shouldReduceMotion && !isSearching;

              return (
                <motion.li
                  key={comp.slug}
                  initial={animateEntrance ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    animateEntrance
                      ? {
                          duration: 0.28,
                          delay: Math.min(idx, 12) * 0.022,
                          ease: EASE_EXPO,
                        }
                      : { duration: 0 }
                  }
                  onMouseEnter={() => setHoveredSlug(comp.slug)}
                  className="relative"
                >
                  {/* Gliding Hover / Focus Surface */}
                  {isActive &&
                    (shouldReduceMotion ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-neutral-50/90 dark:bg-white/[0.035]"
                      />
                    ) : (
                      <motion.span
                        layoutId="components-list-highlight"
                        transition={{
                          type: "spring",
                          stiffness: 520,
                          damping: 38,
                          mass: 0.6,
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-neutral-50/90 dark:bg-white/[0.035]"
                      />
                    ))}

                  {/* Stretched Primary Row Link */}
                  <Link
                    href={`/components/${comp.slug}`}
                    aria-label={`View ${comp.title} component`}
                    onFocus={() => setFocusedSlug(comp.slug)}
                    onBlur={() =>
                      setFocusedSlug((prev) =>
                        prev === comp.slug ? null : prev
                      )
                    }
                    className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500"
                  />

                  <div className="pointer-events-none relative flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
                    {/* Left: Category Glyph Tile + Title + Tagline */}
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-200",
                          isActive
                            ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                            : "border-neutral-200/80 bg-neutral-50/80 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400",
                          isActive && !shouldReduceMotion && "scale-[1.04]"
                        )}
                      >
                        <CategoryIcon className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            className={cn(
                              "font-sans text-sm font-semibold tracking-tight transition-all duration-200",
                              isActive
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-neutral-950 dark:text-white",
                              isActive &&
                                !shouldReduceMotion &&
                                "translate-x-[2px]"
                            )}
                          >
                            {comp.title}
                          </span>
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            <span
                              aria-hidden="true"
                              className="hidden text-neutral-300 dark:text-neutral-700 sm:inline"
                            >
                              /
                            </span>
                            <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                              {comp.category}
                            </span>
                            {isNew && (
                              <span className="inline-flex h-[15px] items-center rounded-sm bg-rose-500 px-1.5 font-sans text-[8px] font-semibold uppercase tracking-wide text-white">
                                New
                              </span>
                            )}
                            {comp.featured && !isNew && (
                              <span className="inline-flex h-[15px] items-center rounded-sm border border-amber-500/25 bg-amber-500/10 px-1.5 font-sans text-[8px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                                Featured
                              </span>
                            )}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                          {comp.tagline || comp.description}
                        </p>
                      </div>
                    </div>

                    {/* Right: Tech Badges + Copy CLI + Morphing Chevron Arrow */}
                    <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                      <div className="hidden items-center gap-1.5 lg:flex">
                        {techBadges.map((badge) => (
                          <span
                            key={badge}
                            className="rounded-md bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={(e) =>
                          handleCopyCli(
                            e,
                            comp.slug,
                            `npx shadcn@latest add ${SITE_CONFIG.url}/r/${comp.slug}.json`
                          )
                        }
                        onFocus={() => setFocusedSlug(comp.slug)}
                        onBlur={() =>
                          setFocusedSlug((prev) =>
                            prev === comp.slug ? null : prev
                          )
                        }
                        title="Copy shadcn CLI command"
                        aria-label={`Copy CLI command for ${comp.title}`}
                        className={cn(
                          "pointer-events-auto relative z-20 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
                          isCopied
                            ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-900 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
                        )}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Terminal className="h-3 w-3 opacity-60" />
                            <span className="hidden sm:inline">Copy CLI</span>
                            <span className="sm:hidden">CLI</span>
                          </>
                        )}
                      </button>

                      <MorphingChevronArrow
                        active={isActive}
                        className={cn(
                          "transition-colors duration-200",
                          isActive
                            ? "text-rose-500 dark:text-rose-400"
                            : "text-neutral-300 dark:text-neutral-600"
                        )}
                      />
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
