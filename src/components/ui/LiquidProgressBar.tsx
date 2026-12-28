"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LiquidProgressBarProps {
  /** Controlled progress percentage (0–100). */
  value?: number;
  /** Initial value when uncontrolled. Default: 62 */
  defaultValue?: number;
  /** Accessible and visible label. Default: "Uploading build" */
  label?: string;
  /** Show interactive demo preset buttons when uncontrolled. Default: true */
  showControls?: boolean;
  className?: string;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export function LiquidProgressBar({
  value: controlledValue,
  defaultValue = 62,
  label = "Uploading build",
  showControls = true,
  className,
}: LiquidProgressBarProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internalValue, setInternalValue] = useState(() => clamp(defaultValue, 0, 100));

  const target = clamp(isControlled ? controlledValue : internalValue, 0, 100);
  const isComplete = target >= 100;

  const progress = useMotionValue(target);
  const smooth = useSpring(progress, {
    stiffness: shouldReduceMotion ? 10000 : 220,
    damping: shouldReduceMotion ? 1000 : 26,
    mass: 0.6,
  });

  const vel = useVelocity(smooth);
  const edgeStretch = useTransform(vel, [-180, 0, 180], [0.7, 1, 1.55]);
  const widthPct = useTransform(smooth, (v) => `${clamp(v, 0, 100)}%`);

  useEffect(() => {
    progress.set(target);
  }, [progress, target]);

  return (
    <div className={cn("w-full max-w-md space-y-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 dark:text-neutral-100">
          <span>{isComplete ? "Upload complete" : label}</span>
          {isComplete && (
            <motion.span
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 26 }}
              className="inline-flex text-emerald-600 dark:text-emerald-400"
            >
              <Check className="h-4 w-4 stroke-[2.5]" />
            </motion.span>
          )}
        </span>
        <span className="font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
          {Math.round(target)}%
        </span>
      </div>

      {/* Track */}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(target)}
        className="relative h-3 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
      >
        <motion.div
          style={{ width: widthPct }}
          className={cn(
            "relative h-full rounded-full transition-colors duration-300",
            isComplete
              ? "bg-emerald-500"
              : "bg-neutral-950 dark:bg-white"
          )}
        >
          {/* Liquid leading edge bulge that flattens when settled */}
          {!shouldReduceMotion && !isComplete && (
            <motion.span
              aria-hidden="true"
              style={{ scaleX: edgeStretch, transformOrigin: "0% 50%" }}
              className="pointer-events-none absolute -right-1 top-0 h-full w-3 rounded-full bg-inherit opacity-85"
            />
          )}
        </motion.div>
      </div>

      {showControls && !isControlled && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {[0, 35, 72, 100].map((preset) => {
            const active = target === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setInternalValue(preset)}
                className={cn(
                  "rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                    : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white"
                )}
              >
                {preset}%
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LiquidProgressBar;
