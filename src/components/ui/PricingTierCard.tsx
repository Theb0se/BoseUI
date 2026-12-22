"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PricingTierCardProps {
  name?: string;
  description?: string;
  monthlyPrice?: number;
  annualPrice?: number;
  features?: string[];
  recommended?: boolean;
  ctaLabel?: string;
  onSelect?: (billing: "monthly" | "annual") => void;
  className?: string;
}

const DEFAULT_FEATURES = [
  "Unlimited personal & commercial projects",
  "CLI & copy-paste TypeScript source",
  "Dark mode & reduced-motion ready",
  "Priority issue triage",
];

export function PricingTierCard({
  name = "Pro",
  description = "For product teams shipping polished interfaces every week.",
  monthlyPrice = 24,
  annualPrice = 19,
  features = DEFAULT_FEATURES,
  recommended = true,
  ctaLabel = "Get started",
  onSelect,
  className,
}: PricingTierCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const price = billing === "annual" ? annualPrice : monthlyPrice;

  return (
    <article
      className={cn(
        "flex w-full max-w-sm flex-col rounded-2xl border bg-white p-6 dark:bg-[#0d0d0f]",
        recommended
          ? "border-neutral-950 shadow-sm dark:border-white"
          : "border-neutral-200 dark:border-neutral-800",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
            {name}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        </div>
        {recommended && (
          <span className="shrink-0 rounded-full bg-rose-500/12 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600 dark:bg-rose-400/15 dark:text-rose-300">
            Popular
          </span>
        )}
      </div>

      {/* Billing toggle */}
      <div className="mt-5 inline-flex w-fit rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 dark:border-neutral-800 dark:bg-neutral-900">
        {(["monthly", "annual"] as const).map((mode) => {
          const active = billing === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setBilling(mode)}
              className={cn(
                "rounded-[6px] px-2.5 py-1 text-[11px] font-medium capitalize transition-colors",
                active
                  ? "bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              )}
            >
              {mode}
            </button>
          );
        })}
      </div>

      {/* Animated price */}
      <div className="mt-5 flex items-baseline gap-1">
        <span className="text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
          $
        </span>
        <div className="relative h-9 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={price}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="inline-block font-sans text-3xl font-semibold leading-9 tracking-tight tabular-nums text-neutral-950 dark:text-white"
            >
              {price}
            </motion.span>
          </AnimatePresence>
        </div>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">/ month</span>
      </div>

      <ul className="mt-5 space-y-2.5 border-t border-neutral-100 pt-5 text-xs text-neutral-700 dark:border-neutral-800/80 dark:text-neutral-300">
        {features.map((feat) => (
          <li key={feat} className="flex items-start gap-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onSelect?.(billing)}
        className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-lg bg-neutral-950 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
      >
        {ctaLabel}
      </button>
    </article>
  );
}

export default PricingTierCard;
