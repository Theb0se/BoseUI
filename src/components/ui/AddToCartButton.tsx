"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AddToCartButtonProps {
  /** Button label. Default: "Add to cart" */
  label?: string;
  /** Label shown briefly after adding. Default: "Added" */
  addedLabel?: string;
  /** Initial cart count. Default: 2 */
  defaultCount?: number;
  /** Called whenever an item is added. */
  onAdd?: (nextCount: number) => void;
  className?: string;
}

export function AddToCartButton({
  label = "Add to cart",
  addedLabel = "Added",
  defaultCount = 2,
  onAdd,
  className,
}: AddToCartButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [count, setCount] = useState(defaultCount);
  const [added, setAdded] = useState(false);
  const [flights, setFlights] = useState<number[]>([]);

  const handleAdd = () => {
    const nextCount = count + 1;
    const id = Date.now() + Math.random();

    if (!shouldReduceMotion) {
      setFlights((prev) => [...prev, id]);
      setTimeout(() => {
        setFlights((prev) => prev.filter((f) => f !== id));
        setCount(nextCount);
      }, 480);
    } else {
      setCount(nextCount);
    }

    setAdded(true);
    onAdd?.(nextCount);
    setTimeout(() => setAdded(false), 950);
  };

  return (
    <div className={cn("relative inline-flex items-center gap-6", className)}>
      {/* Add button */}
      <motion.button
        type="button"
        onClick={handleAdd}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
        className={cn(
          "relative inline-flex h-10 min-w-[132px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a0a0a]",
          added
            ? "bg-emerald-600 hover:bg-emerald-600"
            : "bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {added ? (
            <motion.span
              key="added"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="inline-flex items-center gap-1.5"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{addedLabel}</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Curved arc projectiles */}
      {flights.map((id) => (
        <motion.span
          key={id}
          aria-hidden="true"
          initial={{ x: 66, y: 0, scale: 1, opacity: 1 }}
          animate={{
            x: [66, 128, 174],
            y: [0, -46, -2],
            scale: [1, 0.9, 0.45],
            opacity: [1, 1, 0.3],
          }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-0 top-1/2 z-20 h-3 w-3 -translate-y-1/2 rounded-full bg-rose-500 shadow-sm"
        />
      ))}

      {/* Cart counter */}
      <div
        aria-label={`Cart items: ${count}`}
        aria-live="polite"
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-900 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:text-white"
      >
        <ShoppingBag className="h-4 w-4" />
        <motion.span
          key={count}
          initial={shouldReduceMotion ? false : { scale: 1.45 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 20 }}
          className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-semibold tabular-nums text-white"
        >
          {count}
        </motion.span>
      </div>
    </div>
  );
}

export default AddToCartButton;
