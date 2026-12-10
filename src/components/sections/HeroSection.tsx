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
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";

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
  const [activeDemo, setActiveDemo] = useState<DemoTab>("button");
  const [badgeStatus, setBadgeStatus] = useState<AgentStatus>("analyzing");
  const [stiffness, setStiffness] = useState(380);
  const [damping, setDamping] = useState(24);
  const [selectedPreset, setSelectedPreset] = useState<string>("Snappy");
  const shouldReduceMotion = useReducedMotion();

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
    <section className="relative flex min-h-[calc(100dvh-3.5rem)] flex-col justify-between py-8 sm:py-12 lg:py-16">

      {/* Top / Main Hero Content */}
      <div className="my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Column: Direct Copy & Actions */}
        <div className="lg:col-span-7">
          {/* Subtle Eyebrow Pill */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-neutral-200/90 bg-white/80 px-3 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{CATALOG_INDEX.length} components · {HOOKS_REGISTRY.length} hooks</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.05 }}
            className="text-4xl font-semibold tracking-[-0.035em] text-neutral-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]"
          >
            Motion components you own,{" "}
            <span className="text-neutral-500 dark:text-neutral-400">
              not another npm dependency.
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.12 }}
            className="mt-5 max-w-lg text-base leading-relaxed font-normal text-neutral-600 dark:text-neutral-400 sm:text-[17px]"
          >
            Install Framer Motion components and zero-dependency TypeScript
            hooks via the shadcn CLI. Dial in stiffness and damping live, then
            own the source file in your repo.
          </motion.p>

          {/* Two Clean Actions */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.18 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <motion.div
              whileHover={shouldReduceMotion ? {} : { y: -1 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
            >
              <Link
                href="/components"
                className="group inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 sm:text-sm"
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
                className="inline-flex h-10 items-center justify-center rounded-xl border border-neutral-200 bg-white px-5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white sm:text-sm"
              >
                Browse {HOOKS_REGISTRY.length} hooks
              </Link>
            </motion.div>
          </motion.div>

          {/* Minimal metadata line */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.24, duration: 0.4 }}
            className="mt-5 flex items-center gap-3 font-mono text-[11px] text-neutral-500 dark:text-neutral-500"
          >
            <span>Open-source</span>
            <span>·</span>
            <span>MIT license</span>
            <span>·</span>
            <span>Next.js App Router</span>
          </motion.div>
        </div>

        {/* Right Column: Live Interactive Spring Sandbox */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 26, delay: 0.15 }}
          className="lg:col-span-5"
        >
          <div className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-2xs dark:border-neutral-800 dark:bg-[#0A0A0A]">
              {/* Top Header: segmented tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/80 bg-neutral-50/70 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/50">
                <div className="inline-flex items-center rounded-xl border border-neutral-200/80 bg-neutral-100/80 p-0.5 text-xs dark:border-neutral-800 dark:bg-neutral-900">
                  {DEMO_TABS.map((tab) => {
                    const isActive = activeDemo === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveDemo(tab.id)}
                        className={`relative z-10 flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${isActive
                          ? "text-neutral-950 dark:text-white"
                          : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                          }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="hero-demo-pill"
                            transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-lg bg-white shadow-2xs dark:bg-neutral-800"
                          />
                        )}
                        <Icon className="h-3 w-3" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Interactive Stage */}
              <div className="relative flex min-h-[260px] flex-col items-center justify-center bg-white p-6 sm:p-8 dark:bg-[#0A0A0A]">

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
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/60 bg-neutral-100/60 px-3 py-1 text-[11px] text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
                        <MousePointer className="h-3 w-3 text-blue-500" />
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
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/60 bg-neutral-100/60 px-3 py-1 text-[11px] text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
                        <Sliders className="h-3 w-3 text-blue-500" />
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
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/60 bg-neutral-100/60 px-3 py-1 text-[11px] text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
                        <KeyRound className="h-3 w-3 text-blue-500" />
                        <span>Type digits to trigger keystroke slot bounce physics</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Physics Telemetry HUD */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-neutral-200/80 bg-neutral-50/80 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/60 text-xs">
                {/* Presets */}
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider mr-1">
                    Preset:
                  </span>
                  {SPRING_PRESETS.map((p) => {
                    const isSelected = selectedPreset === p.label;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${isSelected
                          ? "bg-neutral-900 text-white dark:bg-white dark:text-black shadow-2xs"
                          : "border border-neutral-200/80 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white"
                          }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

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
          className="group flex flex-col items-center gap-2 text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded p-1"
        >
          <span className="text-[11px] font-medium tracking-wide text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-950 dark:group-hover:text-white transition-colors">
            Scroll to explore
          </span>
          <div className="h-5 w-3.5 rounded-full border border-neutral-300 dark:border-neutral-700 group-hover:border-neutral-600 dark:group-hover:border-neutral-400 transition-colors flex justify-center pt-1">
            <motion.div
              animate={shouldReduceMotion ? {} : { y: [0, 5, 0], opacity: [1, 0.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
              className="h-1 w-1 rounded-full bg-neutral-500 dark:bg-neutral-400"
            />
          </div>
        </button>
      </motion.div>
    </section>
  );
}
