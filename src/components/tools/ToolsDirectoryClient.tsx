"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, ShieldCheck, X } from "lucide-react";
import { TOOL_GRID_CLASS, type ToolIconPreset } from "@/components/tools/ToolGrid";
import { TOOL_CATEGORIES, type ToolCategory, type ToolMeta } from "@/tools-lib/types";
import { cn } from "@/lib/utils";

export interface ToolsDirectoryClientProps {
  tools: ToolMeta[];
  cardSlots: Record<string, React.ReactNode>;
}

export function ToolsDirectoryClient({
  tools,
  cardSlots,
}: ToolsDirectoryClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | "All">(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [iconPreset, setIconPreset] = useState<ToolIconPreset>("mono");
  const isInitialLoadRef = useRef(true);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    isInitialLoadRef.current = false;
  }, []);

  // Keyboard shortcut: '/' focuses search without inserting '/'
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
        e.stopPropagation();
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, []);

  const availableCategories = useMemo(() => {
    return TOOL_CATEGORIES.filter((cat) =>
      tools.some((t) => t.category === cat)
    );
  }, [tools]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory =
        selectedCategory === "All" || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        tool.name.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        (tool.badge ? tool.badge.toLowerCase().includes(q) : false) ||
        (tool.formats
          ? tool.formats.some((f) => f.toLowerCase().includes(q))
          : false) ||
        tool.tags.some((t) => t.toLowerCase().includes(q)) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [tools, selectedCategory, searchQuery]);

  const isFiltering = selectedCategory !== "All" || searchQuery.trim().length > 0;
  const countLabel =
    filteredTools.length === 1 ? "1 tool" : `${filteredTools.length} tools`;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            <ShieldCheck className="h-3 w-3" />
            <span>100% Browser-Only</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            <span>Zero Uploads</span>
          </span>
        </div>

        <h1 className="font-sans text-3xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-5xl">
          Developer Tools
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-[15px]">
          Fast, zero-upload developer utilities that run completely in your
          browser using native Web APIs. Format data, verify hashes, test
          regular expressions, and convert colors or units without leaving the
          page.
        </p>
      </div>

      {/* Search Bar (40px) + Result Count + Icon Preset Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-500 dark:text-rose-400" />
          <input
            ref={searchInputRef}
            type="text"
            data-primary-search="true"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools..."
            aria-label="Search developer tools"
            className="h-10 w-full rounded-xl border border-neutral-200/80 bg-neutral-50/50 pl-10 pr-12 text-xs text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-neutral-600 dark:focus:bg-neutral-900"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => {
                setSearchQuery("");
                searchInputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-black/10 bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-500 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-400">
              /
            </kbd>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span
            aria-live="polite"
            className="font-mono text-xs text-neutral-500 dark:text-neutral-400"
          >
            {countLabel}
          </span>

          <div
            role="group"
            aria-label="Icon style preset"
            className="inline-flex h-8 items-center rounded-lg border border-black/10 bg-neutral-100/80 p-0.5 dark:border-white/10 dark:bg-neutral-900/70"
          >
            {(["mono", "soft"] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setIconPreset(preset)}
                aria-pressed={iconPreset === preset}
                className={cn(
                  "rounded-md px-2 py-1 font-mono text-[11px] capitalize transition-colors",
                  iconPreset === preset
                    ? "bg-white font-medium text-neutral-950 shadow-2xs dark:bg-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs (small text buttons with sliding underline) */}
      <div
        role="tablist"
        aria-label="Filter tools by category"
        className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-black/[0.08] pb-0 dark:border-white/[0.08]"
      >
        {(["All", ...availableCategories] as const).map((category) => {
          const isSelected = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "relative pb-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--foreground)/0.6)]",
                isSelected
                  ? "text-neutral-950 dark:text-white"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
              )}
            >
              <span>{category}</span>
              {isSelected &&
                (shouldReduceMotion ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-neutral-950 dark:bg-white"
                  />
                ) : (
                  <motion.span
                    layoutId="tools-category-underline"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-neutral-950 dark:bg-white"
                  />
                ))}
            </button>
          );
        })}
      </div>

      {/* Cards Grid or Empty State */}
      {filteredTools.length === 0 ? (
        <div className="mt-8 flex min-h-[220px] flex-col items-center justify-center rounded-[16px] border border-black/[0.08] bg-[var(--tool-card-bg)] p-8 text-center dark:border-white/[0.08]">
          <p className="text-sm font-semibold text-neutral-950 dark:text-white">
            No tools match your search
          </p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Try searching for another format, keyword, or reset the active filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
              searchInputRef.current?.focus();
            }}
            className="mt-4 inline-flex h-9 items-center rounded-xl bg-neutral-950 px-4 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--foreground)/0.6)] focus-visible:ring-offset-2 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div
          data-icon-preset={iconPreset}
          className={cn(TOOL_GRID_CLASS, "mt-6")}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredTools.map((tool, idx) => {
              const useCssEntrance =
                isInitialLoadRef.current && !isFiltering && !shouldReduceMotion;
              const entranceDelayMs = Math.min(idx * 30, 300);

              return (
                <motion.div
                  key={tool.slug}
                  layout={!shouldReduceMotion}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, scale: 0.98 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { opacity: 0, scale: 0.98 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.2,
                    ease: "easeOut",
                  }}
                  style={
                    useCssEntrance
                      ? { animationDelay: `${entranceDelayMs}ms` }
                      : undefined
                  }
                  className={cn("h-full", useCssEntrance && "tool-card-enter")}
                >
                  {cardSlots[tool.slug]}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
