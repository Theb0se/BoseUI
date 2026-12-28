"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Copy } from "lucide-react";

import {
  ParticleMorph,
  type ParticleShape,
} from "@/components/ui/ParticleMorph";
import { copyToClipboard, SITE_CONFIG } from "@/lib/utils";

const HERO_SHAPES: { label: string; shape: ParticleShape }[] = [
  { label: "BoseUI", shape: "BoseUI" },
  { label: "Motion", shape: "Motion" },
  { label: "Craft", shape: "Craft" },
  {
    label: "Bolt",
    shape: {
      label: "Lightning bolt",
      path: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
      viewBox: 24,
    },
  },
  {
    label: "Star",
    shape: {
      label: "Star",
      path: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
      viewBox: 24,
    },
  },
];

const INSTALL_CMD = `npx shadcn@latest add ${SITE_CONFIG.url}/r/particle-morph.json`;
const SHOW_SPONSORS = false;

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [shapeIdx, setShapeIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(INSTALL_CMD);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section className="relative border-b border-neutral-200/70 bg-background dark:border-white/[0.08]">
      <div className="mx-auto max-w-[1200px] px-4 pt-28 pb-16 sm:px-6 sm:pt-36 sm:pb-24">
        {/* Centered minimal copy block */}
        <div className="mx-auto max-w-2xl text-center">
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="text-balance font-sans text-[clamp(2.5rem,5.4vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-neutral-950 dark:text-[#EDEDEF]"
          >
            Interfaces with a little more motion.
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-5 max-w-[48ch] text-base leading-[1.6] text-neutral-600 dark:text-[#8E8E96] sm:text-[17px]"
          >
            Animated React components built with Framer Motion and Tailwind CSS.
            Try them live, copy the source file, and own the code.
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href="/components"
              className="group inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-[#EDEDEF] dark:text-[#0A0A0B] dark:hover:bg-white"
            >
              <span>Browse components</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/docs"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-white/[0.1] dark:bg-[#111113] dark:text-[#EDEDEF] dark:hover:border-white/[0.2] dark:hover:bg-white/[0.04]"
            >
              How to install
            </Link>
          </motion.div>

          {/* Compact copyable install command */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.18 }}
            className="mt-6 flex justify-center"
          >
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy install command"
              className="inline-flex max-w-full items-center gap-2.5 rounded-lg border border-neutral-200/80 bg-neutral-50 px-3 py-1.5 font-mono text-[11px] text-neutral-600 transition-colors hover:border-neutral-300 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-white/[0.08] dark:bg-[#111113] dark:text-[#8E8E96] dark:hover:border-white/[0.16] dark:hover:text-[#EDEDEF] sm:text-xs"
            >
              <span className="truncate">{INSTALL_CMD}</span>
              {copied ? (
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : (
                <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </motion.div>

          <p className="mt-5 font-mono text-[11px] text-neutral-500 dark:text-[#8E8E96]">
            React · TypeScript · Tailwind CSS · MIT
          </p>

          {/* 4 minimal sponsor spots (toggle SHOW_SPONSORS to display) */}
          {SHOW_SPONSORS && (
            <div className="mx-auto mt-8 max-w-2xl">
              <p className="mb-2.5 text-[11px] font-medium text-neutral-400 dark:text-[#8E8E96]/70">
                Sponsors
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <a
                  href="https://hisably.site"
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="group flex h-11 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-semibold tracking-tight text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-white/[0.12] dark:bg-[#111113] dark:text-[#EDEDEF] dark:hover:border-white/[0.24] dark:hover:bg-white/[0.04] dark:focus-visible:ring-white"
                >
                  <span>Hisably</span>
                  <ArrowUpRight
                    className="h-3 w-3 text-neutral-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-700 dark:group-hover:text-white"
                    aria-hidden="true"
                  />
                </a>

                {[2, 3, 4].map((slot) => (
                  <a
                    key={slot}
                    href={`mailto:${SITE_CONFIG.author.email}?subject=${encodeURIComponent(`BoseUI Sponsor Slot #${slot}`)}`}
                    className="flex h-11 items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-transparent px-3 text-[11px] font-medium text-neutral-400 transition-colors hover:border-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-white/[0.1] dark:text-[#8E8E96]/70 dark:hover:border-white/[0.25] dark:hover:text-[#EDEDEF] dark:focus-visible:ring-white"
                  >
                    Email for slot
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Minimal interactive ParticleMorph showcase stage */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-14 max-w-4xl overflow-hidden rounded-2xl border border-neutral-200/80 bg-white dark:border-white/[0.08] dark:bg-[#111113]"
        >
          {/* Minimal tab bar */}
          <div className="flex items-center justify-between gap-4 border-b border-neutral-200/70 px-3 py-2.5 dark:border-white/[0.07] sm:px-4">
            <div
              role="tablist"
              aria-label="Particle morph shapes"
              className="flex items-center gap-1 overflow-x-auto scrollbar-hide"
            >
              {HERO_SHAPES.map((item, i) => {
                const isActive = i === shapeIdx;
                return (
                  <button
                    key={item.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setShapeIdx(i)}
                    className={`relative shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white ${
                      isActive
                        ? "text-neutral-950 dark:text-[#EDEDEF]"
                        : "text-neutral-500 hover:text-neutral-900 dark:text-[#8E8E96] dark:hover:text-[#EDEDEF]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="hero-morph-tab"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 460, damping: 34 }
                        }
                        className="absolute inset-0 rounded-md bg-neutral-100 dark:bg-white/[0.08]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/components/particle-morph"
              className="hidden shrink-0 items-center gap-1 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950 dark:text-[#8E8E96] dark:hover:text-[#EDEDEF] sm:inline-flex"
            >
              <span>View source</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Open, interactive canvas stage */}
          <div className="relative flex flex-col items-center justify-center bg-neutral-50/50 px-4 py-8 dark:bg-[#0A0A0B]/60 sm:px-10 sm:py-10">
            <ParticleMorph
              shape={HERO_SHAPES[shapeIdx].shape}
              gap={4}
              scatterRadius={56}
              className="h-44 sm:h-52 text-neutral-950 dark:text-[#EDEDEF]"
            />
            <p className="mt-2 font-mono text-[11px] text-neutral-400 dark:text-[#8E8E96]/80">
              Hover to scatter · click to burst
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
