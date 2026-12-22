"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Loader2, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AddToCartButtonProps {
  /** Idle button label. Default: "Add to cart" */
  label?: string;
  /** Label shown during the brief loading step. Default: "Adding..." */
  loadingLabel?: string;
  /** Label shown once the item lands. Default: "Added" */
  addedLabel?: string;
  /** Initial cart count. Default: 0 */
  defaultCount?: number;
  /** Called whenever an item is added. */
  onAdd?: (nextCount: number) => void;
  className?: string;
}

type CartPhase = "idle" | "loading" | "tossing" | "added";

export function AddToCartButton({
  label = "Add to cart",
  loadingLabel = "Adding…",
  addedLabel = "Added",
  defaultCount = 0,
  onAdd,
  className,
}: AddToCartButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [count, setCount] = useState(defaultCount);
  const [phase, setPhase] = useState<CartPhase>("idle");
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const handleAdd = () => {
    if (phase !== "idle") return;
    clearTimers();

    const nextCount = count + 1;

    if (shouldReduceMotion) {
      setCount(nextCount);
      setPhase("added");
      onAdd?.(nextCount);
      timersRef.current.push(setTimeout(() => setPhase("idle"), 1100));
      return;
    }

    // 1. Brief loading state
    setPhase("loading");

    // 2. Toss item into the air, morph button to cart, drop item slowly inside
    timersRef.current.push(
      setTimeout(() => {
        setPhase("tossing");
      }, 550)
    );

    // 3. Item lands softly in the cart → Added confirmation
    timersRef.current.push(
      setTimeout(() => {
        setCount(nextCount);
        setPhase("added");
        onAdd?.(nextCount);
      }, 1800)
    );

    // 4. Smoothly return to idle
    timersRef.current.push(
      setTimeout(() => {
        setPhase("idle");
      }, 3000)
    );
  };

  const springMorph = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 220, damping: 28, mass: 0.9 };

  return (
    <motion.button
      type="button"
      layout
      onClick={handleAdd}
      disabled={phase === "loading" || phase === "tossing"}
      aria-live="polite"
      aria-busy={phase === "loading"}
      aria-label={
        phase === "loading"
          ? loadingLabel
          : phase === "added"
            ? `${addedLabel}. Cart count: ${count}`
            : `${label}${count > 0 ? ` (${count} in cart)` : ""}`
      }
      whileTap={shouldReduceMotion || phase !== "idle" ? undefined : { scale: 0.96 }}
      transition={{
        layout: springMorph,
        scale: { type: "spring", stiffness: 420, damping: 28 },
      }}
      className={cn(
        "relative inline-flex h-11 items-center justify-center overflow-visible rounded-full px-5 text-sm font-medium shadow-xs transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a0a0a]",
        phase === "added"
          ? "bg-emerald-600 text-white"
          : "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200",
        (phase === "loading" || phase === "tossing") && "cursor-wait",
        className
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {phase === "idle" && (
          <motion.span
            key="idle"
            layout="position"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>{label}</span>
            {count > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 font-mono text-[10px] font-semibold tabular-nums text-white">
                {count}
              </span>
            )}
          </motion.span>
        )}

        {phase === "loading" && (
          <motion.span
            key="loading"
            layout="position"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        )}

        {phase === "tossing" && (
          <motion.span
            key="tossing"
            layout="position"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-6 w-9 items-center justify-center"
          >
            {/* Slow, graceful toss up into the air, brief float, then smooth glide into the cart */}
            <motion.span
              aria-hidden="true"
              initial={{ x: -16, y: 0, rotate: -18, scale: 0.9, opacity: 0 }}
              animate={{
                x: [-16, -8, 0, 0, 0],
                y: [0, -46, -42, -16, 3],
                rotate: [-18, 25, 90, 145, 180],
                scale: [0.9, 1.12, 1.05, 0.78, 0.28],
                opacity: [0, 1, 1, 0.95, 0],
              }}
              transition={{
                duration: 1.12,
                times: [0, 0.34, 0.56, 0.82, 1],
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute h-3.5 w-3.5 rounded-[4px] bg-rose-400 shadow-sm will-change-transform"
            />

            {/* Cart icon smoothly catches the descending item */}
            <motion.span
              initial={{ y: 0, scaleX: 1, scaleY: 1 }}
              animate={{
                y: [0, 0, 0, 4, -1.5, 0],
                scaleX: [1, 1, 1, 1.16, 0.96, 1],
                scaleY: [1, 1, 1, 0.84, 1.05, 1],
              }}
              transition={{
                duration: 1.18,
                times: [0, 0.55, 0.76, 0.86, 0.94, 1],
                ease: "easeOut",
              }}
              className="inline-flex will-change-transform"
            >
              <ShoppingBag className="h-5 w-5" />
            </motion.span>
          </motion.span>
        )}

        {phase === "added" && (
          <motion.span
            key="added"
            layout="position"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Check className="h-4 w-4 shrink-0 stroke-[2.5]" />
            <span>{addedLabel}</span>
            <motion.span
              key={count}
              initial={shouldReduceMotion ? false : { scale: 1.35 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/25 px-1.5 font-mono text-[10px] font-semibold tabular-nums text-white"
            >
              {count}
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export default AddToCartButton;
