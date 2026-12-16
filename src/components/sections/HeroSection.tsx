"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Sliders,
  MousePointer,
  Activity,
  KeyRound,
} from "lucide-react";

// Real BoseUI components for the live interactive sandbox
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PermissionSwitch } from "@/components/ui/PermissionSwitch";
import { AgentStatusBadge, type AgentStatus } from "@/components/ui/AgentStatusBadge";
import { SpringPinInput } from "@/components/ui/SpringPinInput";
import { SilkBackground } from "@/components/ui/SilkBackground";
import { useTheme } from "@/components/layout/ThemeProvider";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";
import AzimuthCompass from "../ui/AzimuthCompass";
import BookingSlotCalendar from "../ui/BookingSlotCalendar";
import DaySelector from "../ui/DaySelector";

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

const DEMO_TABS: { id: DemoTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "button", label: "Magnetic", icon: MousePointer },
  { id: "switch", label: "Switch", icon: Sliders },
  { id: "badge", label: "Agent", icon: Activity },
  { id: "pin", label: "PIN", icon: KeyRound },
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
  const [stiffness, setStiffness] = useState(380);
  const [damping, setDamping] = useState(24);
  const [selectedPreset, setSelectedPreset] = useState<string>("Snappy");
  const shouldReduceMotion = useReducedMotion();

  const silkColors = theme === "light" ? LIGHT_SILK_COLORS : DARK_SILK_COLORS;

  const applyPreset = (p: (typeof SPRING_PRESETS)[number]) => {
    setStiffness(p.stiffness);
    setDamping(p.damping);
    setSelectedPreset(p.label);
  };

  const scrollToFeaturedComponents = () => {
    const el =
      document.getElementById("featured-components") ||
      document.getElementById("recently-added");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-neutral-100/80 dark:border-neutral-800/60">
      {/* Full-bleed WebGL Silk Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <SilkBackground
          speed="slow"
          grain
          colors={silkColors}
          className="!absolute inset-0 !h-full !min-h-0 w-full rounded-none opacity-45 transition-opacity duration-500 dark:opacity-80"
        >
          <span className="sr-only" />
        </SilkBackground>
        {/* Soft atmospheric veil so copy & sandbox stay razor-sharp in both themes */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/35 to-background dark:from-[#0a0a0a]/30 dark:via-transparent dark:to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_25%_45%,rgba(255,255,255,0.65),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_80%_at_25%_45%,rgba(10,10,10,0.45),transparent_70%)]" />
      </div>



      <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-[1140px] flex-col justify-between px-4 pt-24 pb-8 sm:px-6 sm:pt-28 sm:pb-12 lg:pt-28 lg:pb-16">

        {/* Top / Main Hero Content */}
        <div className="my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Geist Headline & Actions */}
          <div className="lg:col-span-6">
            {/* Headline (Geist Sans + Hand-drawn SVG underline + Tilted Badge) */}
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="font-sans text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-neutral-950 dark:text-white sm:text-5xl lg:text-[3.5rem]"
            >
              Motion components{" "}
              <span className="relative inline-block">
                <span>you own</span>
                <svg
                  viewBox="0 0 180 12"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 h-3 w-full text-cyan-200 dark:text-rose-400/55"
                >
                  <path
                    d="M2 8.5C34 3.5 78 2 118 5.5C142 7.5 162 5 178 3.5"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="ml-2.5 inline-flex -translate-y-2 rotate-3 align-middle rounded-full border border-neutral-200 bg-white px-2 py-0.5 font-sans text-[9px] font-semibold tracking-wide text-emerald-600 uppercase shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-emerald-400 sm:text-[10px]">
                Free · MIT
              </span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.08 }}
              className="mt-6 max-w-lg text-[15px] leading-relaxed font-normal text-neutral-600 dark:text-neutral-400 sm:text-base"
            >
              Install Framer Motion components and zero-dependency TypeScript
              hooks via the shadcn CLI. Dial in stiffness and damping live, then
              own the source file in your repo.
            </motion.p>

            {/* Two Clean Actions (Craft Bench buttons) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.14 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <motion.div
                whileHover={shouldReduceMotion ? {} : { y: -1 }}
                whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
              >
                <Link
                  href="/components"
                  className="group inline-flex h-10 items-center justify-center gap-2 rounded-md border border-neutral-900 bg-neutral-800 px-4 text-sm font-normal text-white shadow-sm transition-all hover:bg-neutral-900 hover:shadow-lg dark:border-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                >
                  <span>Browse {CATALOG_INDEX.length} components</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>

              <motion.div
                whileHover={shouldReduceMotion ? {} : { y: -1 }}
                whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
              >
                <Link
                  href="/hooks"
                  className="inline-flex h-10 items-center justify-center rounded-md border border-neutral-200 bg-white px-4 text-sm font-normal text-neutral-800 shadow-sm transition-all hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-900"
                >
                  Browse {HOOKS_REGISTRY.length} hooks
                </Link>
              </motion.div>
            </motion.div>

            {/* Minimal metadata line */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.35 }}
              className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[11px] text-neutral-400 dark:text-neutral-500"
            >
              <span>{CATALOG_INDEX.length} Primitives</span>
              <span>·</span>
              <span>{HOOKS_REGISTRY.length} Hooks</span>
              <span>·</span>
              <span>Next.js App Router</span>
            </motion.div>
          </div>

          {/* Right Column: Live Interactive Spring Sandbox */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 26, delay: 0.12 }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-xl border border-neutral-200/80 bg-white dark:border-neutral-800 dark:bg-[#0d0d0f]">
              {/* Top Header: segmented tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50/60 px-4 py-2.5 dark:border-neutral-800/80 dark:bg-neutral-900/50">
                <div className="inline-flex items-center rounded-lg border border-neutral-200/80 bg-neutral-100/70 p-0.5 text-xs dark:border-neutral-800 dark:bg-neutral-900">
                  {DEMO_TABS.map((tab) => {
                    const isActive = activeDemo === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveDemo(tab.id)}
                        className={`relative z-10 flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${isActive
                          ? "text-neutral-950 dark:text-white"
                          : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                          }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="hero-demo-pill"
                            transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-md bg-white shadow-xs dark:bg-neutral-800"
                          />
                        )}
                        <Icon className="h-3 w-3" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
                  Live Sandbox
                </span>
              </div>

              {/* Main Interactive Stage (Diagonal Hairline) */}
              <div className="bg-diagonal-hairline relative flex min-h-[268px] flex-col items-center justify-center p-6 sm:p-8">

                <AnimatePresence mode="wait">
                  {activeDemo === "button" && (
                    <motion.div
                      key="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="flex w-full flex-col items-center gap-4 text-center"
                    >
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <MagneticButton
                          variant="primary"
                          size="md"
                          strength={0.42}
                          stiffness={stiffness}
                          damping={damping}
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>Magnetic Pull</span>
                        </MagneticButton>
                        <MagneticButton
                          variant="outline"
                          size="md"
                          strength={0.42}
                          stiffness={stiffness}
                          damping={damping}
                        >
                          <span>Snap Recoil</span>
                        </MagneticButton>
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1 text-[11px] text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400">
                        <MousePointer className="h-3 w-3 text-rose-500 dark:text-rose-400" />
                        <span>Hover near buttons to inspect Hooke&apos;s Law attraction</span>
                      </div>
                    </motion.div>
                  )}

                  {activeDemo === "switch" && (
                    <motion.div
                      key="switch"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="flex w-full flex-col items-center gap-4 text-center"
                    >
                      <PermissionSwitch className="scale-100" />
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1 text-[11px] text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400">
                        <Sliders className="h-3 w-3 text-rose-500 dark:text-rose-400" />
                        <span>Click segments to feel fluid layout projection springs</span>
                      </div>
                    </motion.div>
                  )}

                  {activeDemo === "badge" && (
                    <motion.div
                      key="badge"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="flex w-full flex-col items-center gap-3.5 text-center"
                    >
                      <AgentStatusBadge
                        status={badgeStatus}
                        interactive={true}
                        onStatusChange={(s) => setBadgeStatus(s)}
                        size="md"
                      />
                      <div className="flex flex-wrap items-center justify-center gap-1">
                        {(["reading-docs", "analyzing", "debugging", "success"] as const).map(
                          (s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setBadgeStatus(s)}
                              className={`rounded px-2 py-0.5 font-mono text-[10px] transition-colors ${badgeStatus === s
                                ? "bg-neutral-900 text-white font-medium dark:bg-white dark:text-neutral-900 shadow-2xs"
                                : "bg-neutral-100 text-neutral-600 hover:text-neutral-950 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                                }`}
                            >
                              {s}
                            </button>
                          )
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Click badge or status chips to test 4x4 animated matrix signatures
                      </p>
                    </motion.div>
                  )}

                  {activeDemo === "pin" && (
                    <motion.div
                      key="pin"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="flex w-full flex-col items-center gap-4 text-center"
                    >
                      <SpringPinInput
                        length={4}
                        defaultValue="42"
                        stiffness={stiffness}
                        damping={damping}
                      />
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1 text-[11px] text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400">
                        <KeyRound className="h-3 w-3 text-rose-500 dark:text-rose-400" />
                        <span>Type digits to trigger keystroke slot bounce physics</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Physics Telemetry HUD */}
              <div className="flex flex-col items-center justify-between gap-3 border-t border-neutral-100 bg-neutral-50/70 px-4 py-2.5 text-xs dark:border-neutral-800/80 dark:bg-neutral-900/50 sm:flex-row">
                {/* Presets */}
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 font-mono text-[10px] tracking-wider text-neutral-400 uppercase">
                    Spring:
                  </span>
                  {SPRING_PRESETS.map((p) => {
                    const isSelected = selectedPreset === p.label;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${isSelected
                          ? "bg-neutral-900 text-white shadow-xs dark:bg-white dark:text-neutral-950"
                          : "border border-neutral-200/80 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white"
                          }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
                  k={stiffness} · d={damping}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom: Minimalist Mouse Scroll Indicator */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="flex justify-center pb-2 pt-6"
        >
          <button
            type="button"
            onClick={scrollToFeaturedComponents}
            aria-label="Scroll to explore components"
            className="group flex flex-col items-center gap-2 rounded p-1 text-neutral-400 transition-colors hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:text-white"
          >
            <span className="text-[11px] font-medium tracking-wide text-neutral-500 transition-colors group-hover:text-neutral-950 dark:text-neutral-400 dark:group-hover:text-white">
              Scroll to explore
            </span>
            <div className="flex h-5 w-3.5 justify-center rounded-full border border-neutral-300 pt-1 transition-colors group-hover:border-neutral-600 dark:border-neutral-700 dark:group-hover:border-neutral-400">
              <motion.div
                animate={shouldReduceMotion ? {} : { y: [0, 5, 0], opacity: [1, 0.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                className="h-1 w-1 rounded-full bg-neutral-500 dark:bg-neutral-400"
              />
            </div>
          </button>
        </motion.div>


      </div>


    </section>
  );
}
