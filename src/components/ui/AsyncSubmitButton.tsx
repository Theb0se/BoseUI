"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AsyncSubmitButtonProps {
  label?: string;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  simulateOutcome?: "success" | "error";
  onSubmit?: () => Promise<void> | void;
  className?: string;
}

type SubmitState = "idle" | "loading" | "success" | "error";

export function AsyncSubmitButton({
  label = "Save changes",
  loadingLabel = "Saving…",
  successLabel = "Saved",
  errorLabel = "Try again",
  simulateOutcome = "success",
  onSubmit,
  className,
}: AsyncSubmitButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [state, setState] = useState<SubmitState>("idle");

  const handleClick = async () => {
    if (state === "loading") return;
    setState("loading");

    try {
      if (onSubmit) {
        await onSubmit();
        setState("success");
      } else {
        await new Promise((r) => setTimeout(r, 900));
        setState(simulateOutcome);
      }
    } catch {
      setState("error");
    }

    window.setTimeout(() => {
      setState("idle");
    }, 1700);
  };

  return (
    <motion.button
      type="button"
      layout
      onClick={handleClick}
      disabled={state === "loading"}
      animate={
        state === "error" && !shouldReduceMotion
          ? { x: [0, -6, 6, -4, 4, 0] }
          : { x: 0 }
      }
      transition={{
        layout: { type: "spring", stiffness: 460, damping: 32 },
        x: { duration: 0.36, ease: "easeInOut" },
      }}
      whileTap={shouldReduceMotion || state === "loading" ? undefined : { scale: 0.96 }}
      aria-live="polite"
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 overflow-hidden rounded-full px-5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:cursor-wait dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
        state === "success" && "bg-emerald-600 text-white",
        state === "error" && "bg-rose-600 text-white",
        (state === "idle" || state === "loading") &&
          "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200",
        className
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={state}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
          className="inline-flex items-center gap-2 whitespace-nowrap"
        >
          {state === "loading" && (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          )}
          {state === "success" && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          {state === "error" && <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>
            {state === "idle" && label}
            {state === "loading" && loadingLabel}
            {state === "success" && successLabel}
            {state === "error" && errorLabel}
          </span>
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export default AsyncSubmitButton;
