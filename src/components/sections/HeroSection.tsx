"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Sliders,
  MousePointer,
  Activity,
  KeyRound,
} from "lucide-react";

// Real BoseUI components for the live interactive workbench
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PermissionSwitch } from "@/components/ui/PermissionSwitch";
import { AgentStatusBadge, type AgentStatus } from "@/components/ui/AgentStatusBadge";
import { SpringPinInput } from "@/components/ui/SpringPinInput";
import { SilkBackground } from "@/components/ui/SilkBackground";
import { useTheme } from "@/components/layout/ThemeProvider";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";

const LIGHT_SILK_COLORS: [string, string, string, string] = [
  "#f4f4f5",
  "#ffe4e8",
  "#fda4af",
  "#ffffff",
];

const DARK_SILK_COLORS: [string, string, string, string] = [
  "#09090b",
  "#18181f",
  "#4d051aff",
  "#f88d9dffff",
];

type DemoTab = "button" | "switch" | "badge" | "pin";

const DEMO_TABS: {
  id: DemoTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  slug: string;
}[] = [
  { id: "button", label: "Magnetic", icon: MousePointer, slug: "magnetic-button" },
  { id: "switch", label: "Switch", icon: Sliders, slug: "permission-switch" },
  { id: "badge", label: "Status", icon: Activity, slug: "agent-status-badge" },
  { id: "pin", label: "PIN", icon: KeyRound, slug: "spring-pin-input" },
];

const SPRING_PRESETS = [
  { label: "Snappy", stiffness: 440, damping: 28 },
  { label: "Bouncy", stiffness: 280, damping: 14 },
  { label: "Smooth", stiffness: 180, damping: 22 },
] as const;

export function HeroSection() {
  const { theme } = useTheme();
  const [activeDemo, setActiveDemo] = useState<DemoTab>("button");
  const [badgeStatus, setBadgeStatus] = useState<AgentStatus>("analyzing");
  const [stiffness, setStiffness] = useState(440);
  const [damping, setDamping] = useState(28);
  const [selectedPreset, setSelectedPreset] = useState<string>("Snappy");
  const shouldReduceMotion = useReducedMotion();

  const silkColors = theme === "light" ? LIGHT_SILK_COLORS : DARK_SILK_COLORS;
  const activeTabMeta = DEMO_TABS.find((t) => t.id === activeDemo) ?? DEMO_TABS[0];

  const applyPreset = (p: (typeof SPRING_PRESETS)[number]) => {
    setStiffness(p.stiffness);
    setDamping(p.damping);
    setSelectedPreset(p.label);
  };

  return (
    <section className="relative overflow-hidden border-b border-neutral-200/70 dark:border-neutral-800/70">
      {/* Subtle full-bleed WebGL Silk background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <SilkBackground
          speed="slow"
          grain
          colors={silkColors}
          className="!absolute inset-0 !h-full !min-h-0 w-full rounded-none opacity-35 transition-opacity duration-500 dark:opacity-70"
        >
          <span className="sr-only" />
        </SilkBackground>
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/45 to-background dark:from-[#0a0a0a]/40 dark:via-transparent dark:to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_20%_45%,rgba(255,255,255,0.75),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_80%_at_20%_45%,rgba(10,10,10,0.55),transparent_70%)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[min(100dvh,860px)] max-w-[1140px] flex-col justify-center px-4 pt-24 pb-14 sm:px-6 sm:pt-28 sm:pb-16 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column: clear headline, concise copy, direct actions */}
          <div className="lg:col-span-6">
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="text-balance font-sans text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-neutral-950 dark:text-white sm:text-5xl lg:text-[3.4rem]"
            >
              Interfaces with a little more motion.
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.06 }}
              className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-base"
            >
              React components built with Framer Motion and Tailwind CSS. Try
              the springs live, copy the source file with the shadcn CLI, and
              keep full control over the code in your repo.
            </motion.p>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.12 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/components"
                className="group inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-neutral-950 ps-4 pe-3.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:focus-visible:ring-offset-[#0a0a0a]"
              >
                <span>Browse components</span>
                <ArrowRight
                  size={14}
                  strokeWidth={2}
                  absoluteStrokeWidth
                  className="transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100"
                />
              </Link>

              <Link
                href="/docs"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-300 bg-white/90 px-4 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-neutral-700 dark:bg-neutral-950/80 dark:text-neutral-200 dark:hover:border-neutral-500 dark:hover:bg-neutral-900 dark:focus-visible:ring-offset-[#0a0a0a]"
              >
                How to install
              </Link>
            </motion.div>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.18, duration: 0.35 }}
              className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400"
            >
              <span>{CATALOG_INDEX.length} components</span>
              <span aria-hidden="true">·</span>
              <span>{HOOKS_REGISTRY.length} hooks</span>
              <span aria-hidden="true">·</span>
              <span>TypeScript</span>
              <span aria-hidden="true">·</span>
              <span>MIT license</span>
            </motion.p>
          </div>

          {/* Right column: real interactive component workbench */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="surface-elevated overflow-hidden rounded-xl bg-white dark:bg-[#0d0d0f]">
              {/* Tab bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50/80 px-3.5 py-2.5 dark:border-neutral-800/80 dark:bg-neutral-900/50">
                <div
                  role="tablist"
                  aria-label="Live component demos"
                  className="inline-flex items-center rounded-lg border border-neutral-200/80 bg-neutral-100/80 p-0.5 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  {DEMO_TABS.map((tab) => {
                    const isActive = activeDemo === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={isActive}
                        type="button"
                        onClick={() => setActiveDemo(tab.id)}
                        className={`relative z-10 flex cursor-pointer items-center gap-1.5 rounded-[5px] ps-2 pe-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                          isActive
                            ? "text-neutral-950 dark:text-white"
                            : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-200"
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="hero-demo-tab"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 450, damping: 32 }
                            }
                            className="absolute inset-0 -z-10 rounded-[5px] bg-white shadow-xs dark:bg-neutral-800"
                          />
                        )}
                        <Icon className="h-3 w-3 shrink-0" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <Link
                  href={`/components/${activeTabMeta.slug}`}
                  className="text-[11px] font-medium text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  View source →
                </Link>
              </div>

              {/* Interactive stage */}
              <div className="relative flex min-h-[264px] flex-col items-center justify-center bg-dot-matrix p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  {activeDemo === "button" && (
                    <motion.div
                      key="button"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="flex w-full flex-col items-center gap-5 text-center"
                    >
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <MagneticButton
                          variant="primary"
                          size="md"
                          strength={0.4}
                          stiffness={stiffness}
                          damping={damping}
                        >
                          <span>Deploy preview</span>
                        </MagneticButton>
                        <MagneticButton
                          variant="outline"
                          size="md"
                          strength={0.4}
                          stiffness={stiffness}
                          damping={damping}
                        >
                          <span>View diff</span>
                        </MagneticButton>
                      </div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Move your pointer across either button to feel the spring pull.
                      </p>
                    </motion.div>
                  )}

                  {activeDemo === "switch" && (
                    <motion.div
                      key="switch"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="flex w-full flex-col items-center gap-5 text-center"
                    >
                      <PermissionSwitch />
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Switch between states to test the shared layout transition.
                      </p>
                    </motion.div>
                  )}

                  {activeDemo === "badge" && (
                    <motion.div
                      key="badge"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="flex w-full flex-col items-center gap-4 text-center"
                    >
                      <AgentStatusBadge
                        status={badgeStatus}
                        interactive={true}
                        onStatusChange={(s) => setBadgeStatus(s)}
                        size="md"
                      />
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {(["reading-docs", "analyzing", "debugging", "success"] as const).map(
                          (s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setBadgeStatus(s)}
                              className={`rounded-md px-2 py-0.5 font-mono text-[11px] transition-colors ${
                                badgeStatus === s
                                  ? "bg-neutral-900 font-medium text-white dark:bg-white dark:text-neutral-900"
                                  : "bg-neutral-100 text-neutral-600 hover:text-neutral-950 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                              }`}
                            >
                              {s}
                            </button>
                          )
                        )}
                      </div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Click the badge or pick a state to swap the animated dot matrix.
                      </p>
                    </motion.div>
                  )}

                  {activeDemo === "pin" && (
                    <motion.div
                      key="pin"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="flex w-full flex-col items-center gap-5 text-center"
                    >
                      <SpringPinInput
                        length={4}
                        defaultValue="42"
                        stiffness={stiffness}
                        damping={damping}
                      />
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Type digits to test keystroke slot bounce and focus motion.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom spring preset controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 bg-neutral-50/80 px-4 py-2.5 text-xs dark:border-neutral-800/80 dark:bg-neutral-900/50">
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Spring
                  </span>
                  {SPRING_PRESETS.map((p) => {
                    const isSelected = selectedPreset === p.label;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                          isSelected
                            ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                            : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                  stiffness {stiffness} · damping {damping}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
