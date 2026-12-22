"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface QuantityStepperProps {
  /** Controlled integer quantity. */
  value?: number;
  /** Initial quantity when uncontrolled. Default: 1 */
  defaultValue?: number;
  /** Minimum value. Default: 1 */
  min?: number;
  /** Maximum value. Default: 10 */
  max?: number;
  /** Accessible label. Default: "Quantity" */
  label?: string;
  /** Called whenever quantity changes. */
  onValueChange?: (value: number) => void;
  className?: string;
}

export function QuantityStepper({
  value: controlledValue,
  defaultValue = 1,
  min = 1,
  max = 10,
  label = "Quantity",
  onValueChange,
  className,
}: QuantityStepperProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [internalValue, setInternalValue] = useState(
    Math.min(max, Math.max(min, defaultValue))
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [shakeKey, setShakeKey] = useState(0);

  const count = Math.min(max, Math.max(min, isControlled ? controlledValue : internalValue));

  const update = (delta: 1 | -1) => {
    const next = count + delta;
    if (next < min || next > max) {
      setShakeKey((k) => k + 1);
      return;
    }
    setDirection(delta);
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };

  return (
    <motion.div
      key={shakeKey}
      initial={false}
      animate={
        shakeKey > 0 && !shouldReduceMotion
          ? { x: [0, -4, 4, -2, 2, 0] }
          : { x: 0 }
      }
      transition={{ duration: 0.24, ease: "easeOut" }}
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center rounded-xl border border-neutral-200 bg-white p-1 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <button
        type="button"
        onClick={() => update(-1)}
        aria-label={`Decrease ${label}`}
        aria-disabled={count <= min}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white",
          count <= min && "opacity-40"
        )}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>

      <div
        aria-live="polite"
        className="relative flex h-8 w-11 items-center justify-center overflow-hidden font-mono text-sm font-semibold tabular-nums text-neutral-950 dark:text-white"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.span
            key={count}
            custom={direction}
            initial={
              shouldReduceMotion ? { opacity: 0 } : { y: direction * 16, opacity: 0 }
            }
            animate={{ y: 0, opacity: 1 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { y: direction * -16, opacity: 0 }
            }
            transition={{ type: "spring", stiffness: 520, damping: 32 }}
            className="inline-block"
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => update(1)}
        aria-label={`Increase ${label}`}
        aria-disabled={count >= max}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white",
          count >= max && "opacity-40"
        )}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

export default QuantityStepper;
