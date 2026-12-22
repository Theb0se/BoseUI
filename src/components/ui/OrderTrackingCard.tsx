"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Package, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TrackingStep {
  id: string;
  label: string;
  time: string;
  detail?: string;
}

export interface OrderTrackingCardProps {
  orderId?: string;
  carrier?: string;
  eta?: string;
  steps?: TrackingStep[];
  currentStep?: number;
  className?: string;
}

const DEFAULT_STEPS: TrackingStep[] = [
  { id: "placed", label: "Placed", time: "Dec 18", detail: "Order confirmed at Bengaluru hub" },
  { id: "packed", label: "Packed", time: "Dec 19", detail: "Box sealed & label printed" },
  { id: "shipped", label: "Shipped", time: "Dec 20", detail: "In transit via BlueDart Express" },
  { id: "delivered", label: "Delivered", time: "Est. Dec 22", detail: "Out for delivery to front desk" },
];

export function OrderTrackingCard({
  orderId = "#BS-4821",
  carrier = "BlueDart Express",
  eta = "Arriving today, 5:00 PM",
  steps = DEFAULT_STEPS,
  currentStep = 2,
  className,
}: OrderTrackingCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [expanded, setExpanded] = useState(false);
  const safeSteps = steps.length > 0 ? steps : DEFAULT_STEPS;
  const clampedStep = Math.max(0, Math.min(currentStep, safeSteps.length - 1));
  const progress =
    safeSteps.length > 1 ? clampedStep / (safeSteps.length - 1) : 1;

  return (
    <article
      className={cn(
        "w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">
            <Truck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
              Order <span className="tabular-nums">{orderId}</span>
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {carrier} · {eta}
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {safeSteps[clampedStep].label}
        </span>
      </div>

      {/* Stepper */}
      <div className="relative mt-6">
        <div className="absolute left-3 right-3 top-3 h-0.5 bg-neutral-200 dark:bg-neutral-800" />
        <motion.div
          initial={shouldReduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: progress }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "left center" }}
          className="absolute left-3 right-3 top-3 h-0.5 bg-neutral-950 dark:bg-white"
        />

        <ol className="relative flex justify-between">
          {safeSteps.map((step, idx) => {
            const done = idx < clampedStep;
            const current = idx === clampedStep;
            return (
              <li key={step.id} className="flex flex-col items-center text-center">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold transition-colors",
                    done || current
                      ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-neutral-300 bg-white text-neutral-400 dark:border-neutral-700 dark:bg-[#0d0d0f] dark:text-neutral-500"
                  )}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    idx + 1
                  )}
                </span>
                <span
                  className={cn(
                    "mt-2 text-[11px] font-medium",
                    done || current
                      ? "text-neutral-950 dark:text-white"
                      : "text-neutral-400 dark:text-neutral-500"
                  )}
                >
                  {step.label}
                </span>
                <span className="text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
                  {step.time}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Collapsible tracking log */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="mt-5 flex w-full items-center justify-between rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:focus-visible:ring-white"
      >
        <span className="inline-flex items-center gap-2">
          <Package className="h-3.5 w-3.5 text-neutral-500" aria-hidden="true" />
          Tracking details
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-neutral-500 transition-transform duration-200",
            expanded && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ul className="mt-3 space-y-2 border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
              {safeSteps.map((step, idx) => (
                <li
                  key={step.id}
                  className="flex items-start justify-between gap-3 text-xs"
                >
                  <span
                    className={cn(
                      idx <= clampedStep
                        ? "text-neutral-800 dark:text-neutral-200"
                        : "text-neutral-400 dark:text-neutral-500"
                    )}
                  >
                    {step.detail ?? step.label}
                  </span>
                  <span className="shrink-0 tabular-nums text-neutral-400 dark:text-neutral-500">
                    {step.time}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export default OrderTrackingCard;
