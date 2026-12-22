"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowUpRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotFoundPageProps {
  /** Primary heading. Default: "Page not found" */
  title?: string;
  /** Short explanation sentence. */
  description?: string;
  /** Optional missing route path displayed subtly in mono. */
  path?: string;
  /** Label for the primary action. Default: "Back home" */
  primaryLabel?: string;
  /** Destination URL for the primary action. Default: "/" */
  primaryHref?: string;
  /** Optional click handler for the primary action. */
  onPrimaryClick?: () => void;
  /** Label for the secondary action. Default: "Browse components" */
  secondaryLabel?: string;
  /** Destination URL for the secondary action. Default: "/components" */
  secondaryHref?: string;
  /** Optional click handler for the secondary action. */
  onSecondaryClick?: () => void;
  /** Spring stiffness for cursor parallax. Default: 240 */
  stiffness?: number;
  /** Spring damping for cursor parallax. Default: 24 */
  damping?: number;
  className?: string;
}

export function NotFoundPage({
  title = "Page not found",
  description = "The link might be outdated, or the page may have moved.",
  path,
  primaryLabel = "Back home",
  primaryHref = "/",
  onPrimaryClick,
  secondaryLabel = "Browse components",
  secondaryHref = "/components",
  onSecondaryClick,
  stiffness = 240,
  damping = 24,
  className,
}: NotFoundPageProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const stageRef = useRef<HTMLDivElement>(null);
  const [pulseKey, setPulseKey] = useState(0);

  // Normalized pointer coordinates (-1..1)
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const springCfg = { stiffness, damping, mass: 0.6 };
  const sx = useSpring(px, springCfg);
  const sy = useSpring(py, springCfg);

  // Subtle depth layers for 4 · 0 · 4
  const leftX = useTransform(sx, (v) => v * -14);
  const leftY = useTransform(sy, (v) => v * -10);
  const leftRotate = useTransform(sx, (v) => v * -4);

  const centerX = useTransform(sx, (v) => v * 6);
  const centerY = useTransform(sy, (v) => v * 6);
  const ringRotate = useTransform(sx, [-1, 1], [-36, 36]);

  const rightX = useTransform(sx, (v) => v * 16);
  const rightY = useTransform(sy, (v) => v * 12);
  const rightRotate = useTransform(sx, (v) => v * 4);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    px.set(Math.max(-1, Math.min(1, nx)));
    py.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  const handleReticleTap = () => {
    if (shouldReduceMotion) return;
    setPulseKey((k) => k + 1);
  };

  return (
    <section
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-labelledby="not-found-title"
      className={cn(
        "relative flex min-h-[420px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center dark:border-neutral-800 dark:bg-[#0a0a0c]",
        className
      )}
    >
      {/* Subtle hairline dot matrix surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-matrix opacity-45"
      />

      <div className="relative z-10 flex max-w-lg flex-col items-center">
        {/* Interactive 404 sculptural numerals */}
        <div
          aria-hidden="true"
          className="flex select-none items-center justify-center gap-2 font-sans text-[5.25rem] font-semibold leading-none tracking-[-0.04em] text-neutral-950 dark:text-white sm:gap-4 sm:text-[7rem]"
        >
          <motion.span
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            style={shouldReduceMotion ? undefined : { x: leftX, y: leftY, rotate: leftRotate }}
            className="inline-block tabular-nums"
          >
            4
          </motion.span>

          {/* Geometric rotating reticle standing in for 0 */}
          <motion.button
            type="button"
            tabIndex={-1}
            onClick={handleReticleTap}
            title="Recenter"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.05 }}
            style={shouldReduceMotion ? undefined : { x: centerX, y: centerY }}
            className="relative flex h-[4.5rem] w-[4.5rem] cursor-pointer items-center justify-center rounded-full focus:outline-none sm:h-[6rem] sm:w-[6rem]"
          >
            <motion.svg
              key={pulseKey}
              viewBox="0 0 100 100"
              fill="none"
              style={shouldReduceMotion ? undefined : { rotate: ringRotate }}
              initial={pulseKey > 0 && !shouldReduceMotion ? { scale: 0.9, rotate: -180 } : false}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="h-full w-full"
            >
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="currentColor"
                strokeWidth="7"
                className="text-neutral-950 dark:text-white"
              />
              <circle
                cx="50"
                cy="50"
                r="31"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                className="text-rose-500 dark:text-rose-400"
              />
              <line
                x1="50"
                y1="14"
                x2="50"
                y2="24"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="text-rose-500 dark:text-rose-400"
              />
            </motion.svg>
          </motion.button>

          <motion.span
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26, delay: 0.08 }}
            style={shouldReduceMotion ? undefined : { x: rightX, y: rightY, rotate: rightRotate }}
            className="inline-block tabular-nums"
          >
            4
          </motion.span>
        </div>

        {/* Heading & direct copy */}
        <motion.h1
          id="not-found-title"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 text-balance text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-3xl"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2.5 max-w-[42ch] text-sm leading-relaxed text-neutral-600 dark:text-neutral-400"
        >
          {description}
        </motion.p>

        {path && (
          <p className="mt-3 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            {path}
          </p>
        )}

        {/* Clear recovery actions */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          {onPrimaryClick ? (
            <button
              type="button"
              onClick={onPrimaryClick}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:focus-visible:ring-offset-[#0a0a0c]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{primaryLabel}</span>
            </button>
          ) : (
            <a
              href={primaryHref}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:focus-visible:ring-offset-[#0a0a0c]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{primaryLabel}</span>
            </a>
          )}

          {onSecondaryClick ? (
            <button
              type="button"
              onClick={onSecondaryClick}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-500 dark:hover:bg-neutral-900 dark:focus-visible:ring-offset-[#0a0a0c]"
            >
              <span>{secondaryLabel}</span>
              <RotateCcw className="h-3.5 w-3.5 text-neutral-500" />
            </button>
          ) : (
            <a
              href={secondaryHref}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-500 dark:hover:bg-neutral-900 dark:focus-visible:ring-offset-[#0a0a0c]"
            >
              <span>{secondaryLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-neutral-500" />
            </a>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default NotFoundPage;
