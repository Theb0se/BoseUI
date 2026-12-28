"use client";

import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface StackedTabItem {
  title: string;
  value: string;
  content: React.ReactNode;
}

export interface StackedDeckTabsProps {
  /** Tab definitions with stacked card content. */
  tabs?: StackedTabItem[];
  /** Default active tab value. */
  defaultValue?: string;
  /** Additional classes for the tab bar container. */
  containerClassName?: string;
  /** Additional classes for the active tab highlight pill. */
  activeTabClassName?: string;
  /** Additional classes for each tab button. */
  tabClassName?: string;
  /** Additional classes for the stacked card container. */
  contentClassName?: string;
  /** Additional classes for the outer wrapper. */
  className?: string;
}

const DEFAULT_TABS: StackedTabItem[] = [
  {
    title: "Overview",
    value: "overview",
    content: (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-white/[0.1] dark:bg-[#111113]">
        <div>
          <span className="inline-block rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-white/[0.08] dark:text-neutral-300">
            Workspace
          </span>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Product Roadmap
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Track quarterly milestones, active releases, and design reviews in one
            calm view. Hover the tabs or deck to peek behind the active card.
          </p>
        </div>
        <div className="mt-6 flex items-center gap-6 border-t border-neutral-100 pt-4 text-xs text-neutral-500 dark:border-white/[0.06] dark:text-neutral-400">
          <span>
            <strong className="font-semibold tabular-nums text-neutral-950 dark:text-white">
              12
            </strong>{" "}
            in progress
          </span>
          <span>
            <strong className="font-semibold tabular-nums text-neutral-950 dark:text-white">
              8
            </strong>{" "}
            completed
          </span>
        </div>
      </div>
    ),
  },
  {
    title: "Motion",
    value: "motion",
    content: (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50 p-6 shadow-sm dark:border-white/[0.1] dark:bg-[#141418]">
        <div>
          <span className="inline-block rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
            GPU Transforms
          </span>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Smooth Depth Fanning
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Animates exclusively with transform and opacity for crisp 60fps
            stacking—no layout shifts and automatic reduced-motion fallbacks.
          </p>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-neutral-200/70 pt-4 dark:border-white/[0.06]">
          <div className="rounded-lg bg-white p-2.5 text-center dark:bg-white/[0.04]">
            <p className="font-mono text-xs font-semibold text-neutral-950 dark:text-white">
              scale
            </p>
            <p className="mt-0.5 text-[10px] text-neutral-500">0.94 / 0.88</p>
          </div>
          <div className="rounded-lg bg-white p-2.5 text-center dark:bg-white/[0.04]">
            <p className="font-mono text-xs font-semibold text-neutral-950 dark:text-white">
              rotateX
            </p>
            <p className="mt-0.5 text-[10px] text-neutral-500">subtle tilt</p>
          </div>
          <div className="rounded-lg bg-white p-2.5 text-center dark:bg-white/[0.04]">
            <p className="font-mono text-xs font-semibold text-neutral-950 dark:text-white">
              opacity
            </p>
            <p className="mt-0.5 text-[10px] text-neutral-500">depth fade</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Code",
    value: "code",
    content: (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-950 p-6 text-neutral-200 shadow-sm dark:border-white/[0.1] dark:bg-[#0d0d10]">
        <div>
          <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
            TypeScript
          </span>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-white">
            Drop-in Source Ownership
          </h3>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-xs leading-relaxed text-neutral-300">
            <code>{`<StackedDeckTabs tabs={items} defaultValue="overview" />`}</code>
          </pre>
        </div>
        <p className="mt-6 border-t border-white/10 pt-4 text-xs text-neutral-400">
          Keyboard accessible with Arrow Left / Right navigation.
        </p>
      </div>
    ),
  },
  {
    title: "Settings",
    value: "settings",
    content: (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-white/[0.1] dark:bg-[#111113]">
        <div>
          <span className="inline-block rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
            Preferences
          </span>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Deck Behavior
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Scoped layout IDs mean you can safely mount multiple stacked tab
            decks on the same page without animation conflicts.
          </p>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4 text-xs text-neutral-500 dark:border-white/[0.06] dark:text-neutral-400">
          <span>Reduced motion</span>
          <span className="font-mono text-emerald-600 dark:text-emerald-400">
            Supported
          </span>
        </div>
      </div>
    ),
  },
];

export function StackedDeckTabs({
  tabs: propTabs = DEFAULT_TABS,
  defaultValue,
  containerClassName,
  activeTabClassName,
  tabClassName,
  contentClassName,
  className,
}: StackedDeckTabsProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const pillId = useId();
  const safeTabs = propTabs.length > 0 ? propTabs : DEFAULT_TABS;

  const initialIndex = Math.max(
    0,
    defaultValue ? safeTabs.findIndex((t) => t.value === defaultValue) : 0
  );

  const [activeValue, setActiveValue] = useState(safeTabs[initialIndex].value);
  const [hovering, setHovering] = useState(false);

  const selectTab = (value: string) => {
    setActiveValue(value);
  };

  // Reorder so the active card sits at index 0 while preserving deck order behind it
  const activeIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.value === activeValue)
  );
  const orderedTabs = [
    safeTabs[activeIdx],
    ...safeTabs.slice(activeIdx + 1),
    ...safeTabs.slice(0, activeIdx),
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (activeIdx + 1) % safeTabs.length;
      setActiveValue(safeTabs[next].value);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (activeIdx - 1 + safeTabs.length) % safeTabs.length;
      setActiveValue(safeTabs[prev].value);
    }
  };

  return (
    <div className={cn("w-full max-w-2xl", className)}>
      {/* Tab bar */}
      <div
        role="tablist"
        aria-label="Stacked tabs"
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        className={cn(
          "relative inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-neutral-200/80 bg-neutral-100/80 p-1 scrollbar-hide dark:border-white/[0.08] dark:bg-white/[0.04]",
          containerClassName
        )}
      >
        {safeTabs.map((tab) => {
          const isActive = tab.value === activeValue;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectTab(tab.value)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white sm:text-sm",
                isActive
                  ? "text-neutral-950 dark:text-white"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200",
                tabClassName
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={pillId}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 34 }
                  }
                  className={cn(
                    "absolute inset-0 rounded-full bg-white shadow-xs dark:bg-white/[0.12]",
                    activeTabClassName
                  )}
                />
              )}
              <span className="relative z-10">{tab.title}</span>
            </button>
          );
        })}
      </div>

      {/* Stacked card deck */}
      <div
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        style={{ perspective: 1200 }}
        className={cn("relative mt-14 h-[260px] w-full sm:mt-16 sm:h-[280px]", contentClassName)}
      >
        {orderedTabs.map((tab, idx) => {
          const isFront = idx === 0;
          const visible = idx < 3;
          const targetY = hovering
            ? idx * -28
            : idx * -14;
          const targetScale = 1 - idx * 0.055;
          const targetRotateX = hovering && !isFront ? idx * -2.2 : 0;
          const targetOpacity = visible ? Math.max(0, 1 - idx * 0.22) : 0;

          return (
            <motion.div
              key={tab.value}
              role="tabpanel"
              aria-hidden={!isFront}
              onClick={!isFront && visible ? () => selectTab(tab.value) : undefined}
              initial={false}
              animate={
                shouldReduceMotion
                  ? {
                      opacity: isFront ? 1 : 0,
                      scale: 1,
                      y: 0,
                      rotateX: 0,
                    }
                  : {
                      opacity: targetOpacity,
                      scale: targetScale,
                      y: targetY,
                      rotateX: targetRotateX,
                    }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0.12 }
                  : {
                      type: "spring",
                      stiffness: 340,
                      damping: 30,
                      mass: 0.9,
                    }
              }
              style={{
                zIndex: safeTabs.length - idx,
                transformOrigin: "top center",
                pointerEvents: isFront || (hovering && visible) ? "auto" : "none",
              }}
              className={cn(
                "absolute inset-0 h-full w-full will-change-transform",
                !isFront && visible && "cursor-pointer"
              )}
            >
              {tab.content}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default StackedDeckTabs;
