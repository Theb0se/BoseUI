"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  RotateCcw,
  Eye,
  Code2,
  Terminal,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Monitor,
  Tablet,
  Smartphone,
  Sparkles,
  Grid3X3,
  CircleDot,
  Square,
  SlidersHorizontal,
  Slash,
} from "lucide-react";
import { ComponentPreview } from "@/components/docs/preview";
import { CodeViewer } from "@/components/docs/CodeViewer";
import {
  SpringPreviewProvider,
  extractSpringConfigs,
  rewriteUsageWithSpringProps,
  type SpringPhysicsValues,
} from "@/components/docs/SpringPreviewContext";
import posthog from "posthog-js";
import type { ComponentPropMeta } from "@/types/component";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { cn, copyToClipboard } from "@/lib/utils";

export interface ComponentPreviewStageProps {
  slug: string;
  sourceCode: string;
  usageCode?: string;
  filePath: string;
  componentProps?: ComponentPropMeta[];
}

const SPRING_PRESETS: Array<{ label: string; values: SpringPhysicsValues }> = [
  { label: "Snappy", values: { stiffness: 420, damping: 28, mass: 0.6 } },
  { label: "Bouncy", values: { stiffness: 260, damping: 10, mass: 0.8 } },
  { label: "Gentle", values: { stiffness: 120, damping: 20, mass: 1.2 } },
];

type TabId = "preview" | "usage" | "code";
type BackgroundPattern = "hairline" | "dots" | "grid" | "clean";
type ViewportSize = "desktop" | "tablet" | "mobile";

const TAB_META = {
  preview: { icon: Eye, label: "Preview" },
  usage: { icon: Terminal, label: "Usage" },
  code: { icon: Code2, label: "Code" },
} as const;

export function ComponentPreviewStage({
  slug,
  sourceCode,
  usageCode,
  filePath,
  componentProps,
}: ComponentPreviewStageProps) {
  const [activeTab, setActiveTab] = useState<TabId>("preview");
  const [replayKey, setReplayKey] = useState(0);
  const [copiedSource, setCopiedSource] = useState(false);
  const [copiedAiPrompt, setCopiedAiPrompt] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewportSize, setViewportSize] = useState<ViewportSize>("desktop");
  const [bgPattern, setBgPattern] = useState<BackgroundPattern>("hairline");
  const [mounted, setMounted] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const isWidget = useMemo(
    () =>
      CATALOG_INDEX.some(
        (entry) => entry.slug === slug && entry.category === "Widgets"
      ),
    [slug]
  );

  const springConfigs = useMemo(
    () => extractSpringConfigs(componentProps),
    [componentProps]
  );

  const springDefaults = useMemo<SpringPhysicsValues>(() => {
    const map: SpringPhysicsValues = {};
    for (const cfg of springConfigs) {
      map[cfg.key] = cfg.defaultValue;
    }
    return map;
  }, [springConfigs]);

  const [springValues, setSpringValues] = useState<SpringPhysicsValues>(springDefaults);

  useEffect(() => {
    setSpringValues(springDefaults);
  }, [slug, springDefaults]);

  const isSpringModified = useMemo(
    () => springConfigs.some((cfg) => springValues[cfg.key] !== cfg.defaultValue),
    [springConfigs, springValues]
  );

  const effectiveUsageCode = useMemo(() => {
    if (!usageCode || springConfigs.length === 0) return usageCode;
    return rewriteUsageWithSpringProps(usageCode, springValues, springDefaults);
  }, [usageCode, springConfigs.length, springValues, springDefaults]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleExitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
    }
  }, []);

  // Lock body scroll and listen for Escape when in fullscreen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleExitFullscreen();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow || "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen, handleExitFullscreen]);

  const handleQuickCopy = async () => {
    const targetCode =
      activeTab === "usage" && effectiveUsageCode ? effectiveUsageCode : sourceCode;
    const ok = await copyToClipboard(targetCode);
    if (ok) {
      posthog.capture("component_source_copied", {
        slug,
        tab: activeTab === "usage" && effectiveUsageCode ? "usage" : "code",
      });
      setCopiedSource(true);
      setTimeout(() => setCopiedSource(false), 1500);
    }
  };

  const handleCopyAiPrompt = async () => {
    const promptText = `I want to integrate the BoseUI "${slug}" component into my React project with Tailwind CSS and Framer Motion.\n\nHere is the component source code:\n\`\`\`tsx\n// ${filePath}\n${sourceCode}\n\`\`\`\n\n${effectiveUsageCode ? `Here is the usage example:\n\`\`\`tsx\n${effectiveUsageCode}\n\`\`\`\n\n` : ""}Please help me customize and wire this component with proper TypeScript types, accessible attributes, and responsive layout.`;
    const ok = await copyToClipboard(promptText);
    if (ok) {
      posthog.capture("ai_prompt_copied", { slug });
      setCopiedAiPrompt(true);
      setTimeout(() => setCopiedAiPrompt(false), 1500);
    }
  };

  const handleReset = () => {
    setIsRotating(true);
    setReplayKey((k) => k + 1);
    setTimeout(() => setIsRotating(false), 450);
  };

  const tabs: TabId[] = usageCode
    ? ["preview", "usage", "code"]
    : ["preview", "code"];

  const renderStageCanvas = (isFs = false) => (
    <div
      key={`stage-canvas-${replayKey}-${viewportSize}-${bgPattern}`}
      className={cn(
        "relative flex min-h-[360px] w-full items-center justify-center overflow-auto p-4 transition-colors duration-150 sm:min-h-[440px] sm:p-12",
        "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]",
        isFs && "min-h-[calc(100vh-44px)] py-8"
      )}
    >
      {/* Background pattern texture */}
      {bgPattern === "hairline" && (
        <div
          aria-hidden="true"
          className="bg-diagonal-hairline pointer-events-none absolute inset-0"
        />
      )}
      {bgPattern === "dots" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(0,0,0,0.07)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_60%,transparent_100%)] dark:bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)]"
        />
      )}
      {bgPattern === "grid" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.05)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_60%,transparent_100%)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)]"
        />
      )}

      {/* Responsive Viewport Container */}
      <div
        className={cn(
          "relative z-10 flex w-full items-center justify-center",
          viewportSize === "desktop" && (isWidget ? "max-w-[360px]" : "max-w-full"),
          viewportSize === "tablet" &&
            "max-w-[768px] rounded-xl border border-dashed border-black/15 bg-white p-8 dark:border-white/15 dark:bg-black",
          viewportSize === "mobile" &&
            "max-w-[390px] rounded-xl border border-dashed border-black/15 bg-white p-6 dark:border-white/15 dark:bg-black"
        )}
      >
        <SpringPreviewProvider value={springConfigs.length > 0 ? springValues : undefined}>
          <ComponentPreview
            slug={slug}
            className={
              isWidget
                ? "w-full max-w-[360px]"
                : viewportSize === "desktop"
                ? "max-w-none"
                : undefined
            }
          />
        </SpringPreviewProvider>
      </div>

      {/* Subtle responsive indicator badge when scaled down */}
      {viewportSize !== "desktop" && (
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-md border border-black/10 bg-white px-2 py-0.5 font-mono text-[10px] text-black/60 dark:border-white/10 dark:bg-black dark:text-white/60">
          {viewportSize === "tablet" ? "Tablet · 768px" : "Mobile · 390px"}
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="group/stage overflow-hidden rounded-xl border border-neutral-200/80 bg-white transition-colors duration-150 hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700">
        {/* ── Minimal Craft Bench Toolbar (44px) ── */}
        <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-3 py-1.5 dark:border-neutral-800/80">
          {/* Left: Segmented Control (Preview | Usage | Code) */}
          <div
            role="tablist"
            aria-label="Component view mode"
            className="inline-flex items-center gap-0.5"
          >
            {tabs.map((tabId) => {
              const { label } = TAB_META[tabId];
              const isActive = activeTab === tabId;

              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tabId)}
                  className={cn(
                    "relative z-10 inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-sans text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/40",
                    isActive
                      ? "text-black dark:text-white"
                      : "text-black/55 hover:text-black dark:text-white/55 dark:hover:text-white"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="stage-tab-indicator"
                      className="absolute inset-0 rounded-lg bg-black/[0.06] dark:bg-white/[0.08]"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 32 }
                      }
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{label}</span>
                    {tabId === "usage" && isSpringModified && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400"
                        title="Usage snippet updated with live spring values"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Icon-Only Controls */}
          <div className="flex items-center gap-0.5">
            {activeTab === "preview" && (
              <>
                {/* Viewport Switcher (Desktop+) */}
                <div
                  role="group"
                  aria-label="Preview viewport"
                  className="hidden items-center gap-0.5 md:inline-flex"
                >
                  <button
                    type="button"
                    onClick={() => setViewportSize("desktop")}
                    title="Desktop (Full Width)"
                    aria-label="Desktop viewport"
                    aria-pressed={viewportSize === "desktop"}
                    className={cn(
                      "inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/40 sm:h-8 sm:w-8",
                      viewportSize === "desktop"
                        ? "bg-black/[0.06] text-black dark:bg-white/[0.08] dark:text-white"
                        : "text-black/50 hover:bg-black/[0.05] hover:text-black dark:text-white/50 dark:hover:bg-white/[0.07] dark:hover:text-white"
                    )}
                  >
                    <Monitor className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportSize("tablet")}
                    title="Tablet View (768px)"
                    aria-label="Tablet viewport"
                    aria-pressed={viewportSize === "tablet"}
                    className={cn(
                      "inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/40 sm:h-8 sm:w-8",
                      viewportSize === "tablet"
                        ? "bg-black/[0.06] text-black dark:bg-white/[0.08] dark:text-white"
                        : "text-black/50 hover:bg-black/[0.05] hover:text-black dark:text-white/50 dark:hover:bg-white/[0.07] dark:hover:text-white"
                    )}
                  >
                    <Tablet className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportSize("mobile")}
                    title="Mobile View (390px)"
                    aria-label="Mobile viewport"
                    aria-pressed={viewportSize === "mobile"}
                    className={cn(
                      "inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/40 sm:h-8 sm:w-8",
                      viewportSize === "mobile"
                        ? "bg-black/[0.06] text-black dark:bg-white/[0.08] dark:text-white"
                        : "text-black/50 hover:bg-black/[0.05] hover:text-black dark:text-white/50 dark:hover:bg-white/[0.07] dark:hover:text-white"
                    )}
                  >
                    <Smartphone className="h-4 w-4" />
                  </button>
                </div>

                {/* Background Pattern Toggle */}
                <button
                  type="button"
                  onClick={() =>
                    setBgPattern((p) =>
                      p === "hairline"
                        ? "dots"
                        : p === "dots"
                          ? "grid"
                          : p === "grid"
                            ? "clean"
                            : "hairline"
                    )
                  }
                  title={`Background: ${bgPattern}`}
                  aria-label="Cycle preview background pattern"
                  className="hidden h-10 w-10 items-center justify-center rounded-lg text-black/50 transition-colors duration-150 hover:bg-black/[0.05] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:text-white/50 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus-visible:ring-rose-400/40 sm:inline-flex sm:h-8 sm:w-8"
                >
                  {bgPattern === "hairline" ? (
                    <Slash className="h-4 w-4" />
                  ) : bgPattern === "dots" ? (
                    <CircleDot className="h-4 w-4" />
                  ) : bgPattern === "grid" ? (
                    <Grid3X3 className="h-4 w-4" />
                  ) : (
                    <Square className="h-4 w-4" />
                  )}
                </button>

                {/* Reset / Replay Animation */}
                <button
                  type="button"
                  onClick={handleReset}
                  title="Replay / Reset component animation"
                  aria-label="Replay component animation"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-black/55 transition-colors duration-150 hover:bg-black/[0.05] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-white/55 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus-visible:ring-white/40 sm:h-8 sm:w-8"
                >
                  <RotateCcw
                    className={cn(
                      "h-4 w-4 transition-transform duration-300",
                      !shouldReduceMotion && isRotating && "-rotate-180"
                    )}
                  />
                </button>

                {/* Fullscreen Trigger */}
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  title="Open full screen preview stage"
                  aria-label="Open full screen preview stage"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-black/55 transition-colors duration-150 hover:bg-black/[0.05] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-white/55 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus-visible:ring-white/40 sm:h-8 sm:w-8"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </>
            )}

            {/* Copy Prompt for AI Tools */}
            <button
              type="button"
              onClick={handleCopyAiPrompt}
              title="Copy formatted prompt for Cursor, v0, and Claude"
              aria-label="Copy prompt for AI"
              className="hidden h-10 w-10 items-center justify-center rounded-lg text-black/55 transition-colors duration-150 hover:bg-black/[0.05] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-white/55 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus-visible:ring-white/40 sm:inline-flex sm:h-8 sm:w-8"
            >
              {copiedAiPrompt ? (
                <Check className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </button>

            {/* Quick Copy Code / Usage */}
            <button
              type="button"
              onClick={handleQuickCopy}
              title={activeTab === "usage" ? "Copy usage code" : "Copy source code"}
              aria-label={activeTab === "usage" ? "Copy usage code" : "Copy source code"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-black/55 transition-colors duration-150 hover:bg-black/[0.05] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-white/55 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus-visible:ring-white/40 sm:h-8 sm:w-8"
            >
              {copiedSource ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* ── Stage Body Panels ── */}
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === "preview" ? (
            <motion.div
              key="preview-tab"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.12 }}
              className={cn(
                springConfigs.length > 0 &&
                  "grid grid-cols-1 lg:grid-cols-[1fr_272px]"
              )}
            >
              {renderStageCanvas(false)}

              {springConfigs.length > 0 && (
                <aside
                  aria-label="Spring physics controls"
                  className="flex flex-col justify-between gap-4 border-t border-black/10 p-4 dark:border-white/10 lg:border-l lg:border-t-0"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-black/60 dark:text-white/60" />
                        <span className="font-sans text-xs font-semibold tracking-tight text-black dark:text-white">
                          Spring Physics
                        </span>
                      </div>
                      {isSpringModified && (
                        <button
                          type="button"
                          onClick={() => setSpringValues(springDefaults)}
                          className="font-mono text-[10px] text-black/60 underline-offset-2 hover:text-black hover:underline dark:text-white/60 dark:hover:text-white"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    {/* Quick Presets */}
                    <div className="flex flex-wrap gap-1.5">
                      {SPRING_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setSpringValues((prev) => {
                              const next = { ...prev };
                              for (const cfg of springConfigs) {
                                const val = preset.values[cfg.key];
                                if (val !== undefined) {
                                  next[cfg.key] = val;
                                }
                              }
                              return next;
                            });
                          }}
                          className="rounded-md border border-black/10 px-2 py-1 font-mono text-[10px] font-medium text-black/70 transition-colors duration-150 hover:border-black/25 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:border-white/10 dark:text-white/70 dark:hover:border-white/25 dark:hover:text-white dark:focus-visible:ring-white/40"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    {/* Parameter Sliders */}
                    <div className="space-y-3.5">
                      {springConfigs.map((cfg) => {
                        const value = springValues[cfg.key] ?? cfg.defaultValue;
                        return (
                          <div key={cfg.key} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <label
                                htmlFor={`spring-slider-${slug}-${cfg.key}`}
                                className="font-mono text-[11px] text-black/60 dark:text-white/60"
                              >
                                {cfg.key}
                              </label>
                              <span className="font-mono text-[11px] font-semibold tabular-nums text-black dark:text-white">
                                {value}
                              </span>
                            </div>
                            <input
                              id={`spring-slider-${slug}-${cfg.key}`}
                              type="range"
                              min={cfg.min}
                              max={cfg.max}
                              step={cfg.step}
                              value={value}
                              onChange={(e) => {
                                const nextVal = Number(e.target.value);
                                setSpringValues((prev) => ({
                                  ...prev,
                                  [cfg.key]: nextVal,
                                }));
                              }}
                              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-black/15 accent-rose-500 dark:bg-white/15 dark:accent-rose-400"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {effectiveUsageCode && (
                    <div className="flex items-center justify-between border-t border-black/10 pt-3 dark:border-white/10">
                      <span className="font-mono text-[10px] text-black/55 dark:text-white/55">
                        {isSpringModified
                          ? "Usage snippet synced"
                          : "Default spring values"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("usage")}
                        className="font-mono text-[10px] font-semibold text-black underline-offset-2 hover:underline dark:text-white"
                      >
                        View Usage →
                      </button>
                    </div>
                  )}
                </aside>
              )}
            </motion.div>
          ) : activeTab === "usage" && effectiveUsageCode ? (
            <motion.div
              key="usage-tab"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.12 }}
            >
              <CodeViewer
                embedded
                code={effectiveUsageCode}
                filename="example.tsx"
                language="tsx"
                maxHeight="460px"
              />
            </motion.div>
          ) : (
            <motion.div
              key="code-tab"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.12 }}
            >
              <CodeViewer
                embedded
                code={sourceCode}
                filename={filePath}
                language="tsx"
                maxHeight="520px"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Fullscreen Preview Modal Portal ── */}
      {mounted &&
        isFullscreen &&
        createPortal(
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen component preview stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[9990] flex h-screen w-screen flex-col bg-white dark:bg-[#060606]"
          >
            {/* Fullscreen Header Control Bar */}
            <div className="relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 bg-white/95 px-4 py-3 backdrop-blur-xl dark:border-neutral-800 dark:bg-[#0A0A0A]/95 sm:px-6">
              {/* File details */}
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="font-mono text-xs font-semibold text-neutral-900 dark:text-white">
                  {filePath}
                </span>
              </div>

              {/* Viewport Width Controls */}
              <div
                role="group"
                aria-label="Responsive preview sizing"
                className="hidden items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900 sm:inline-flex"
              >
                <button
                  type="button"
                  onClick={() => setViewportSize("desktop")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    viewportSize === "desktop"
                      ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportSize("tablet")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    viewportSize === "tablet"
                      ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  <Tablet className="h-3.5 w-3.5" />
                  <span>Tablet (768px)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportSize("mobile")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    viewportSize === "mobile"
                      ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  )}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Mobile (390px)</span>
                </button>
              </div>

              {/* Right Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 font-mono text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:border-neutral-900 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
                >
                  <RotateCcw
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-500",
                      isRotating && "-rotate-180"
                    )}
                  />
                  <span>Reset</span>
                </button>

                <button
                  type="button"
                  onClick={handleQuickCopy}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 font-mono text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:border-neutral-900 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
                >
                  {copiedSource ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 font-mono text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Exit</span>
                  <kbd className="hidden rounded bg-white/20 px-1 py-0.5 text-[9px] dark:bg-black/15 sm:inline-block">
                    ESC
                  </kbd>
                </button>
              </div>
            </div>

            {/* Fullscreen Interactive Canvas */}
            <div className="relative flex-1 overflow-y-auto overscroll-contain">
              {renderStageCanvas(true)}
            </div>
          </motion.div>,
          document.body
        )}
    </>
  );
}
