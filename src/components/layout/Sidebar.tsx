"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Layers,
  HeartHandshake,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
  Sparkles,
  ChevronRight,
  MousePointerClick,
  LayoutGrid,
  Compass,
  SlidersHorizontal,
  Type,
  Flame,
  Laptop,
  ChevronsUpDown,
  Webhook,
  Clock,
  Wrench,
  Database,
  Braces,
  Globe,
  Palette,
  KeyRound,
  Cpu,
} from "lucide-react";
import { PULSE_COMPONENTS } from "@/registry/generated-catalog";
import { GitHubStarsCount } from "@/components/layout/GitHubStarsCount";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";
import { HOOK_CATEGORIES } from "@/hooks-lib/types";
import { TOOLS_REGISTRY } from "@/tools-lib/registry";
import { TOOL_CATEGORIES } from "@/tools-lib/types";
import { isBlock } from "@/lib/blocks";
import { SITE_CONFIG } from "@/config/site";
import { BuyMeAChai } from "@/components/layout/BuyMeAChai";
import { cn } from "@/lib/utils";

// Category configurations with curated Lucide icons and display names
const CATEGORY_CONFIG: Record<
  string,
  {
    name: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Buttons: { name: "Buttons", icon: MousePointerClick },
  Cards: { name: "Cards & Bento", icon: LayoutGrid },
  Navigation: { name: "Navigation & Docks", icon: Compass },
  Inputs: { name: "Inputs & Forms", icon: SlidersHorizontal },
  Text: { name: "Text & Typography", icon: Type },
  Motion: { name: "Physics & Motion", icon: Flame },
  Backgrounds: { name: "Visual & Canvas", icon: Sparkles },
  Overlays: { name: "Overlays & Feedback", icon: Layers },
  Mockups: { name: "Mockups & Frames", icon: Laptop },
  Widgets: { name: "Widgets & Instruments", icon: Cpu },
};

const CATEGORY_ORDER = [
  "Buttons",
  "Cards",
  "Navigation",
  "Inputs",
  "Text",
  "Motion",
  "Backgrounds",
  "Overlays",
  "Mockups",
  "Widgets",
];

const HOOK_CATEGORY_CONFIG: Record<
  string,
  {
    name: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Timing: { name: "Timing & Timers", icon: Clock },
  State: { name: "State & Storage", icon: Layers },
  "DOM & Events": { name: "DOM & Events", icon: MousePointerClick },
  "Data & Async": { name: "Data & Async", icon: Database },
  Utilities: { name: "Browser & Utilities", icon: Wrench },
};

const TOOL_CATEGORY_CONFIG: Record<
  string,
  {
    name: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  "Text and Encoding": { name: "Text and Encoding", icon: Type },
  "JSON and Data": { name: "JSON and Data", icon: Braces },
  "Web and URLs": { name: "Web and URLs", icon: Globe },
  "Dev Utilities": { name: "Dev Utilities", icon: Wrench },
  "Design and CSS": { name: "Design and CSS", icon: Palette },
  "Security and IDs": { name: "Security and IDs", icon: KeyRound },
  "Time and Numbers": { name: "Time and Numbers", icon: Clock },
};

export function Sidebar() {
  const pathname = usePathname();
  const isHooksRoute =
    pathname === "/hooks" || pathname.startsWith("/hooks/");
  const isToolsRoute =
    pathname === "/tools" || pathname.startsWith("/tools/");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const activeLinkRef = useRef<HTMLAnchorElement | null>(null);

  // Group all components into categories (sorted alphabetically inside each category)
  const categorizedComponents = useMemo(() => {
    const map = new Map<string, typeof PULSE_COMPONENTS>();

    for (const comp of PULSE_COMPONENTS) {
      const cat = comp.category || "Other";
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat)!.push(comp);
    }

    // Sort items alphabetically inside each category
    for (const [cat, list] of map.entries()) {
      list.sort((a, b) =>
        a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
      );
      map.set(cat, list);
    }

    // Return ordered list of categories
    const orderedKeys = [
      ...CATEGORY_ORDER.filter((k) => map.has(k)),
      ...Array.from(map.keys()).filter((k) => !CATEGORY_ORDER.includes(k)),
    ];

    return orderedKeys.map((catKey) => ({
      key: catKey,
      name: CATEGORY_CONFIG[catKey]?.name || catKey,
      icon: CATEGORY_CONFIG[catKey]?.icon || Layers,
      items: map.get(catKey) || [],
    }));
  }, []);

  // Group all hooks into categories (sorted alphabetically inside each category)
  const categorizedHooks = useMemo(() => {
    const map = new Map<string, typeof HOOKS_REGISTRY>();

    for (const hook of HOOKS_REGISTRY) {
      const cat = hook.category;
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat)!.push(hook);
    }

    for (const [cat, list] of map.entries()) {
      list.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      );
      map.set(cat, list);
    }

    return HOOK_CATEGORIES.filter((k) => map.has(k)).map((catKey) => ({
      key: catKey,
      name: HOOK_CATEGORY_CONFIG[catKey]?.name || catKey,
      icon: HOOK_CATEGORY_CONFIG[catKey]?.icon || Webhook,
      items: map.get(catKey) || [],
    }));
  }, []);

  const categorizedTools = useMemo(() => {
    const map = new Map<string, typeof TOOLS_REGISTRY>();

    for (const tool of TOOLS_REGISTRY) {
      const cat = tool.category;
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat)!.push(tool);
    }

    return TOOL_CATEGORIES.filter((k) => map.has(k)).map((catKey) => ({
      key: catKey,
      name: TOOL_CATEGORY_CONFIG[catKey]?.name || catKey,
      icon: TOOL_CATEGORY_CONFIG[catKey]?.icon || Wrench,
      items: map.get(catKey) || [],
    }));
  }, []);

  const activeToolInfo = useMemo(() => {
    if (!pathname.startsWith("/tools/")) return null;
    const slug = pathname.replace("/tools/", "").toLowerCase();
    const found = TOOLS_REGISTRY.find((t) => t.slug.toLowerCase() === slug);
    return found ? { slug: found.slug, category: found.category } : null;
  }, [pathname]);

  const activeHookInfo = useMemo(() => {
    if (!pathname.startsWith("/hooks/")) return null;
    const slug = pathname.replace("/hooks/", "").toLowerCase();
    const found = HOOKS_REGISTRY.find(
      (h) =>
        h.slug.toLowerCase() === slug || h.name.toLowerCase() === slug
    );
    return found ? { slug: found.slug, category: found.category } : null;
  }, [pathname]);

  // Determine active component and its category
  const activeComponentInfo = useMemo(() => {
    if (!pathname.startsWith("/components/")) return null;
    const slug = pathname.replace("/components/", "").toLowerCase();
    const found = PULSE_COMPONENTS.find(
      (c) =>
        c.slug.toLowerCase() === slug ||
        c.componentName.toLowerCase() === slug
    );
    return found ? { slug: found.slug, category: found.category } : null;
  }, [pathname]);

  // Track accordion state for each category
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const cat of CATEGORY_ORDER) {
      initial[cat] = true; // Default all categories open for instant discoverability
    }
    for (const cat of HOOK_CATEGORIES) {
      initial[`hook:${cat}`] = true;
    }
    for (const cat of TOOL_CATEGORIES) {
      initial[`tool:${cat}`] = true;
    }
    return initial;
  });

  // Ensure active category is expanded on navigation
  useEffect(() => {
    if (activeComponentInfo?.category) {
      setOpenCategories((prev) => ({
        ...prev,
        [activeComponentInfo.category]: true,
      }));
    }
    if (activeHookInfo?.category) {
      setOpenCategories((prev) => ({
        ...prev,
        [`hook:${activeHookInfo.category}`]: true,
      }));
    }
    if (activeToolInfo?.category) {
      setOpenCategories((prev) => ({
        ...prev,
        [`tool:${activeToolInfo.category}`]: true,
      }));
    }
  }, [activeComponentInfo, activeHookInfo, activeToolInfo]);

  // Automatically scroll active link into view
  useEffect(() => {
    if (activeLinkRef.current) {
      activeLinkRef.current.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close mobile drawer on Escape key press
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  // Keyboard shortcut: '/' focuses the sidebar filter input unless a page-level search input owns '/'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT" &&
        !document.querySelector('[data-primary-search="true"]')
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleCategory = useCallback((catKey: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [catKey]: !prev[catKey],
    }));
  }, []);

  const allExpanded = useMemo(() => {
    if (isHooksRoute) {
      return categorizedHooks.every((c) => openCategories[`hook:${c.key}`] !== false);
    }
    if (isToolsRoute) {
      return categorizedTools.every((c) => openCategories[`tool:${c.key}`] !== false);
    }
    return categorizedComponents.every((c) => openCategories[c.key] !== false);
  }, [isHooksRoute, isToolsRoute, categorizedHooks, categorizedTools, categorizedComponents, openCategories]);

  const toggleAllCategories = useCallback(() => {
    const targetState = !allExpanded;
    const nextState: Record<string, boolean> = { ...openCategories };
    if (isHooksRoute) {
      for (const cat of categorizedHooks) {
        nextState[`hook:${cat.key}`] = targetState;
      }
    } else if (isToolsRoute) {
      for (const cat of categorizedTools) {
        nextState[`tool:${cat.key}`] = targetState;
      }
    } else {
      for (const cat of categorizedComponents) {
        nextState[cat.key] = targetState;
      }
    }
    setOpenCategories(nextState);
  }, [allExpanded, isHooksRoute, isToolsRoute, categorizedHooks, categorizedTools, categorizedComponents, openCategories]);

  // Filtered categories when search query is entered
  const filteredCategories = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return categorizedComponents;

    return categorizedComponents
      .map((cat) => {
        const matchingItems = cat.items.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.slug.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            (c.keywords || []).some((k) => k.toLowerCase().includes(q)) ||
            (c.badges || []).some((b) => b.toLowerCase().includes(q))
        );
        return {
          ...cat,
          items: matchingItems,
        };
      })
      .filter((cat) => cat.items.length > 0);
  }, [filter, categorizedComponents]);

  const filteredHookCategories = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return categorizedHooks;

    return categorizedHooks
      .map((cat) => {
        const matchingItems = cat.items.filter(
          (h) =>
            h.name.toLowerCase().includes(q) ||
            h.slug.toLowerCase().includes(q) ||
            h.category.toLowerCase().includes(q) ||
            h.tags.some((t) => t.toLowerCase().includes(q))
        );
        return {
          ...cat,
          items: matchingItems,
        };
      })
      .filter((cat) => cat.items.length > 0);
  }, [filter, categorizedHooks]);

  const filteredToolCategories = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return categorizedTools;

    return categorizedTools
      .map((cat) => {
        const matchingItems = cat.items.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.slug.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
            t.keywords.some((kw) => kw.toLowerCase().includes(q))
        );
        return {
          ...cat,
          items: matchingItems,
        };
      })
      .filter((cat) => cat.items.length > 0);
  }, [filter, categorizedTools]);

  const totalMatches = useMemo(() => {
    if (isHooksRoute) {
      return filteredHookCategories.reduce((sum, cat) => sum + cat.items.length, 0);
    }
    if (isToolsRoute) {
      return filteredToolCategories.reduce((sum, cat) => sum + cat.items.length, 0);
    }
    return filteredCategories.reduce((sum, cat) => sum + cat.items.length, 0);
  }, [isHooksRoute, isToolsRoute, filteredHookCategories, filteredToolCategories, filteredCategories]);

  const shouldReduceMotion = useReducedMotion();

  const latestComponentSlugs = useMemo(() => {
    const sorted = [...PULSE_COMPONENTS].sort((a, b) =>
      (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
    );
    return new Set(sorted.slice(0, 10).map((c) => c.slug));
  }, []);

  const sidebarContent = (
    <div className="flex min-h-full flex-col">
      <nav
        aria-label={
          isHooksRoute
            ? "Hooks navigation"
            : isToolsRoute
              ? "Tools navigation"
              : "Components navigation"
        }
        className="flex-1 px-5 py-5"
      >
        {/* Quick Search / Filter Bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-rose-500 dark:text-rose-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={
              isHooksRoute
                ? `Filter ${HOOKS_REGISTRY.length} hooks...`
                : isToolsRoute
                  ? `Filter ${TOOLS_REGISTRY.length} tools...`
                  : `Filter ${PULSE_COMPONENTS.length} components...`
            }
            aria-label={
              isHooksRoute
                ? "Filter hooks"
                : isToolsRoute
                  ? "Filter tools"
                  : "Filter components"
            }
            className="h-9 w-full rounded-lg border border-neutral-200/80 bg-neutral-50/50 pl-8 pr-9 text-xs text-neutral-800 placeholder:text-neutral-400 transition-colors duration-150 hover:border-neutral-300 focus-visible:border-neutral-400 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:hover:border-neutral-700 dark:focus-visible:border-neutral-600 dark:focus-visible:bg-neutral-900"
          />
          <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {filter ? (
              <button
                type="button"
                aria-label="Clear filter"
                onClick={() => setFilter("")}
                className="rounded p-0.5 text-neutral-400 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none rounded border border-neutral-200/80 bg-white px-1.5 py-0.5 font-mono text-[10px] leading-none text-neutral-400 dark:border-neutral-700/80 dark:bg-neutral-800 dark:text-neutral-400">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Overview Links */}
        {!filter && (
          <div className="mt-6">
            <div className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-400 dark:text-neutral-500">
              Overview
            </div>
            <ul className="space-y-0.5">
              <li>
                <Link
                  href="/components"
                  aria-current={pathname === "/components" ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "relative flex h-9 items-center justify-between rounded-md px-2 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 lg:h-8",
                    pathname === "/components"
                      ? "font-medium text-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {pathname === "/components" && (
                    <motion.span
                      layoutId={
                        shouldReduceMotion ? undefined : "sidebar-active-indicator"
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-0 top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <div className="flex items-center gap-2 truncate">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
                    <span className="truncate" title="Components">
                      Components
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-neutral-300 dark:text-neutral-600">
                    {PULSE_COMPONENTS.length}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/hooks"
                  aria-current={
                    pathname === "/hooks" || pathname.startsWith("/hooks/")
                      ? "page"
                      : undefined
                  }
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "relative flex h-9 items-center justify-between rounded-md px-2 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 lg:h-8",
                    pathname === "/hooks" || pathname.startsWith("/hooks/")
                      ? "font-medium text-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {(pathname === "/hooks" || pathname.startsWith("/hooks/")) && (
                    <motion.span
                      layoutId={
                        shouldReduceMotion ? undefined : "sidebar-active-indicator"
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-0 top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <div className="flex items-center gap-2 truncate">
                    <Webhook className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
                    <span className="truncate" title="Hooks">
                      Hooks
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-neutral-300 dark:text-neutral-600">
                    {HOOKS_REGISTRY.length}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/tools"
                  aria-current={isToolsRoute ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "relative flex h-9 items-center justify-between rounded-md px-2 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 lg:h-8",
                    isToolsRoute
                      ? "font-medium text-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {isToolsRoute && (
                    <motion.span
                      layoutId={
                        shouldReduceMotion ? undefined : "sidebar-active-indicator"
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-0 top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <div className="flex items-center gap-2 truncate">
                    <Wrench className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
                    <span className="truncate" title="Tools">
                      Tools
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-neutral-300 dark:text-neutral-600">
                    {TOOLS_REGISTRY.length}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/docs"
                  aria-current={pathname === "/docs" ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "relative flex h-9 items-center gap-2 rounded-md px-2 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 lg:h-8",
                    pathname === "/docs"
                      ? "font-medium text-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {pathname === "/docs" && (
                    <motion.span
                      layoutId={
                        shouldReduceMotion ? undefined : "sidebar-active-indicator"
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-0 top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
                  <span className="truncate" title="Documentation & CLI">
                    Documentation &amp; CLI
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/contributing"
                  aria-current={
                    pathname === "/docs/contributing" ? "page" : undefined
                  }
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "relative flex h-9 items-center gap-2 rounded-md px-2 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 lg:h-8",
                    pathname === "/docs/contributing"
                      ? "font-medium text-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  {pathname === "/docs/contributing" && (
                    <motion.span
                      layoutId={
                        shouldReduceMotion ? undefined : "sidebar-active-indicator"
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-0 top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                    />
                  )}
                  <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
                  <span className="truncate" title="Contributing">
                    Contributing
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        )}

        {/* Categories Section Header */}
        <div className="mt-6 space-y-4 pb-6">
          <div className="flex items-center justify-between font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-400 dark:text-neutral-500">
            <span>
              {filter ? `Matches (${totalMatches})` : "Categories"}
            </span>
            {!filter && (
              <button
                type="button"
                onClick={toggleAllCategories}
                className="flex items-center gap-1 rounded px-1 py-0.5 font-mono text-[10px] font-normal lowercase tracking-normal text-neutral-400 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-500 dark:hover:text-white"
                title={allExpanded ? "Collapse all categories" : "Expand all categories"}
              >
                <ChevronsUpDown className="h-3 w-3" />
                <span>{allExpanded ? "collapse" : "expand"}</span>
              </button>
            )}
          </div>

          {/* Search with no results */}
          {(isHooksRoute
            ? filteredHookCategories.length === 0
            : isToolsRoute
              ? filteredToolCategories.length === 0
              : filteredCategories.length === 0) && (
            <div className="px-2 py-8 text-center">
              <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                {isHooksRoute
                  ? "No hooks found"
                  : isToolsRoute
                    ? "No tools found"
                    : "No components found"}
              </p>
              <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                No matches for &ldquo;{filter}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setFilter("")}
                className="mt-3 inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
              >
                Clear filter
              </button>
            </div>
          )}

          {/* Hooks Category Accordion Groups */}
          {isHooksRoute &&
            filteredHookCategories.map((category) => {
              const Icon = category.icon;
              const catStateKey = `hook:${category.key}`;
              const isOpen = filter ? true : openCategories[catStateKey] !== false;
              const categoryHasActive = activeHookInfo?.category === category.key;

              return (
                <div key={category.key} className="space-y-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleCategory(catStateKey)}
                    className={cn(
                      "group flex h-8 w-full items-center justify-between rounded-md px-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                      categoryHasActive && !isOpen
                        ? "text-neutral-950 dark:text-white"
                        : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-colors group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-300" />
                      <span className="truncate">{category.name}</span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono text-[10px] tabular-nums text-neutral-300 dark:text-neutral-600">
                        {category.items.length}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-3.5 w-3.5 text-neutral-300 transition-transform duration-150 dark:text-neutral-600",
                          isOpen && "rotate-90 text-neutral-500 dark:text-neutral-400"
                        )}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <ul className="ml-2.5 space-y-0.5 border-l border-neutral-100 pl-3 dark:border-neutral-800/80">
                      {category.items.map((hook) => {
                        const href = `/hooks/${hook.slug}`;
                        const isActive =
                          pathname.toLowerCase() === href.toLowerCase();

                        return (
                          <li key={hook.slug}>
                            <Link
                              ref={isActive ? activeLinkRef : undefined}
                              href={href}
                              aria-current={isActive ? "page" : undefined}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "group relative flex h-8 items-center justify-between rounded-md px-2 font-mono text-[12px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                                isActive
                                  ? "font-medium text-neutral-950 dark:text-white"
                                  : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                              )}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId={
                                    shouldReduceMotion
                                      ? undefined
                                      : "sidebar-active-indicator"
                                  }
                                  transition={
                                    shouldReduceMotion
                                      ? { duration: 0 }
                                      : { type: "spring", stiffness: 380, damping: 32 }
                                  }
                                  aria-hidden="true"
                                  className="absolute bottom-1.5 -left-[13px] top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                                />
                              )}
                              <span className="truncate" title={hook.name}>
                                {hook.name}
                              </span>
                              {hook.isNew && (
                                <span className="ml-1.5 inline-flex h-[14px] shrink-0 items-center justify-center rounded-sm bg-rose-500 px-1.5 font-sans text-[8px] font-semibold uppercase leading-none tracking-wide text-white">
                                  New
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}

          {/* Tools Category Accordion Groups */}
          {isToolsRoute &&
            filteredToolCategories.map((category) => {
              const Icon = category.icon;
              const catStateKey = `tool:${category.key}`;
              const isOpen = filter ? true : openCategories[catStateKey] !== false;
              const categoryHasActive = activeToolInfo?.category === category.key;

              return (
                <div key={category.key} className="space-y-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleCategory(catStateKey)}
                    className={cn(
                      "group flex h-8 w-full items-center justify-between rounded-md px-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                      categoryHasActive && !isOpen
                        ? "text-neutral-950 dark:text-white"
                        : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-colors group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-300" />
                      <span className="truncate">{category.name}</span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono text-[10px] tabular-nums text-neutral-300 dark:text-neutral-600">
                        {category.items.length}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-3.5 w-3.5 text-neutral-300 transition-transform duration-150 dark:text-neutral-600",
                          isOpen && "rotate-90 text-neutral-500 dark:text-neutral-400"
                        )}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <ul className="ml-2.5 space-y-0.5 border-l border-neutral-100 pl-3 dark:border-neutral-800/80">
                      {category.items.map((tool) => {
                        const href = `/tools/${tool.slug}`;
                        const isActive =
                          pathname.toLowerCase() === href.toLowerCase();

                        return (
                          <li key={tool.slug}>
                            <Link
                              ref={isActive ? activeLinkRef : undefined}
                              href={href}
                              aria-current={isActive ? "page" : undefined}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "group relative flex h-8 items-center justify-between rounded-md px-2 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                                isActive
                                  ? "font-medium text-neutral-950 dark:text-white"
                                  : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                              )}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId={
                                    shouldReduceMotion
                                      ? undefined
                                      : "sidebar-active-indicator"
                                  }
                                  transition={
                                    shouldReduceMotion
                                      ? { duration: 0 }
                                      : { type: "spring", stiffness: 380, damping: 32 }
                                  }
                                  aria-hidden="true"
                                  className="absolute bottom-1.5 -left-[13px] top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                                />
                              )}
                              <span className="truncate" title={tool.name}>
                                {tool.name}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}

          {/* Component Category Accordion Groups */}
          {!isHooksRoute &&
            !isToolsRoute &&
            filteredCategories.map((category) => {
              const Icon = category.icon;
              const isOpen = filter ? true : openCategories[category.key] !== false;
              const categoryHasActive =
                activeComponentInfo?.category === category.key;

              return (
                <div key={category.key} className="space-y-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleCategory(category.key)}
                    className={cn(
                      "group flex h-8 w-full items-center justify-between rounded-md px-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                      categoryHasActive && !isOpen
                        ? "text-neutral-950 dark:text-white"
                        : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-colors group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-300" />
                      <span className="truncate">{category.name}</span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono text-[10px] tabular-nums text-neutral-300 dark:text-neutral-600">
                        {category.items.length}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-3.5 w-3.5 text-neutral-300 transition-transform duration-150 dark:text-neutral-600",
                          isOpen && "rotate-90 text-neutral-500 dark:text-neutral-400"
                        )}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <ul className="ml-2.5 space-y-0.5 border-l border-neutral-100 pl-3 dark:border-neutral-800/80">
                      {category.items.map((comp) => {
                        const href = `/components/${comp.slug}`;
                        const isActive =
                          pathname.toLowerCase() === href.toLowerCase();
                        const isNew = latestComponentSlugs.has(comp.slug);
                        const compIsBlock = isBlock(comp.slug);

                        return (
                          <li key={comp.slug}>
                            <Link
                              ref={isActive ? activeLinkRef : undefined}
                              href={href}
                              aria-current={isActive ? "page" : undefined}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "group relative flex h-8 items-center justify-between rounded-md px-2 text-[13px] leading-snug transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                                isActive
                                  ? "font-medium text-neutral-950 dark:text-white"
                                  : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                              )}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId={
                                    shouldReduceMotion
                                      ? undefined
                                      : "sidebar-active-indicator"
                                  }
                                  transition={
                                    shouldReduceMotion
                                      ? { duration: 0 }
                                      : { type: "spring", stiffness: 380, damping: 32 }
                                  }
                                  aria-hidden="true"
                                  className="absolute bottom-1.5 -left-[13px] top-1.5 w-0.5 rounded-full bg-rose-500 dark:bg-rose-400"
                                />
                              )}
                              <span className="truncate" title={comp.title}>
                                {comp.title}
                              </span>

                              <div className="ml-1.5 flex shrink-0 items-center gap-1">
                                {compIsBlock && (
                                  <span className="inline-flex h-[14px] items-center justify-center rounded-sm border border-neutral-200 bg-neutral-50 px-1 font-mono text-[8px] font-medium uppercase leading-none tracking-wide text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                                    Block
                                  </span>
                                )}

                                {isNew && (
                                  <span className="inline-flex h-[14px] items-center justify-center rounded-sm bg-rose-500 px-1.5 font-sans text-[8px] font-semibold uppercase leading-none tracking-wide text-white">
                                    New
                                  </span>
                                )}
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
        </div>
      </nav>

      {/* Sticky Sidebar Footer (Craft Bench pattern) */}
      <div className="shrink-0 border-t border-neutral-100 bg-white px-5 py-4 dark:border-neutral-800/80 dark:bg-[#0a0a0a]">
        <p className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
          {SITE_CONFIG.license} licensed for personal &amp; commercial projects. By{" "}
          <a
            href={SITE_CONFIG.author.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-neutral-300 underline-offset-2 hover:text-neutral-950 dark:decoration-neutral-700 dark:hover:text-white"
          >
            {SITE_CONFIG.author.name}
          </a>
          .
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href="/docs"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center justify-center rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-800 shadow-xs transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-900"
          >
            Docs &amp; CLI &rsaquo;
          </Link>
          <a
            href={SITE_CONFIG.author.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-neutral-900 bg-neutral-800 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-900 dark:border-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <span>GitHub</span>
            <GitHubStarsCount showIcon className="text-[11px] opacity-90" />
          </a>
        </div>

        <BuyMeAChai variant="sidebar" className="mt-2" />

        <p className="mt-2.5 text-[11px] text-neutral-400 dark:text-neutral-500">
          © 2026 {SITE_CONFIG.name}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar Toggle Bar */}
      <div className="sticky top-14 z-30 flex items-center justify-between border-b border-neutral-100 bg-white/95 px-4 py-2.5 backdrop-blur-md dark:border-neutral-800/80 dark:bg-[#0a0a0a]/95 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-8 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:hover:border-neutral-700 dark:hover:bg-neutral-900"
        >
          {mobileOpen ? (
            <PanelLeftClose className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
          ) : (
            <PanelLeftOpen className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
          )}
          <span>
            {isHooksRoute
              ? "Browse Hooks"
              : isToolsRoute
                ? "Browse Tools"
                : "Browse Components"}
          </span>
        </button>

        <span className="font-mono text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
          {isHooksRoute
            ? `${HOOKS_REGISTRY.length} Hooks`
            : isToolsRoute
              ? `${TOOLS_REGISTRY.length} Tools`
              : `${PULSE_COMPONENTS.length} Components`}
        </span>
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.aside
              data-lenis-prevent
              initial={shouldReduceMotion ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? undefined : { x: "-100%" }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.25,
                ease: "easeOut",
              }}
              className="scrollbar-hover fixed bottom-0 left-0 top-14 z-50 w-72 overflow-y-auto overscroll-contain border-r border-neutral-100 bg-white dark:border-neutral-800/80 dark:bg-[#0a0a0a] sm:w-80"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sticky Sidebar */}
      <aside
        data-lenis-prevent
        className="hidden w-64 shrink-0 border-r border-neutral-100 bg-white dark:border-neutral-800/80 dark:bg-[#0a0a0a] lg:block xl:w-72 2xl:w-80"
      >
        <div className="sticky top-14 h-[calc(100dvh-3.5rem)]">
          <div
            data-lenis-prevent
            className="scrollbar-hover h-full overflow-y-auto overscroll-contain"
          >
            {sidebarContent}
          </div>
        </div>
      </aside>
    </>
  );
}
