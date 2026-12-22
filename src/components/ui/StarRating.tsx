"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StarRatingProps {
  /** Controlled rating value (1–max). */
  value?: number;
  /** Initial rating when uncontrolled. Default: 4 */
  defaultValue?: number;
  /** Total number of stars. Default: 5 */
  max?: number;
  /** Accessible label. Default: "Rating" */
  label?: string;
  /** Called when a star is selected. */
  onValueChange?: (rating: number) => void;
  className?: string;
}

export function StarRating({
  value: controlledValue,
  defaultValue = 4,
  max = 5,
  label = "Rating",
  onValueChange,
  className,
}: StarRatingProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [hovered, setHovered] = useState<number | null>(null);

  const value = isControlled ? controlledValue : internalValue;
  const displayValue = hovered ?? value;

  const choose = (next: number) => {
    const clamped = Math.min(max, Math.max(1, next));
    if (!isControlled) setInternalValue(clamped);
    onValueChange?.(clamped);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      choose(value + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      choose(value - 1);
    }
  };

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div
        role="radiogroup"
        aria-label={label}
        onMouseLeave={() => setHovered(null)}
        onKeyDown={handleKeyDown}
        className="inline-flex items-center gap-1"
      >
        {Array.from({ length: max }).map((_, i) => {
          const starNum = i + 1;
          const active = starNum <= displayValue;
          return (
            <motion.button
              key={starNum}
              type="button"
              role="radio"
              aria-checked={value === starNum}
              aria-label={`${starNum} out of ${max} stars`}
              onMouseEnter={() => setHovered(starNum)}
              onClick={() => choose(starNum)}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.15 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
              transition={{ type: "spring", stiffness: 500, damping: 24 }}
              className="rounded p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Star
                className={cn(
                  "h-5 w-5 transition-colors",
                  active
                    ? "fill-amber-400 text-amber-400"
                    : "fill-transparent text-neutral-300 dark:text-neutral-700"
                )}
              />
            </motion.button>
          );
        })}
      </div>

      <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
        {value} / {max}
      </span>
    </div>
  );
}

export default StarRating;
