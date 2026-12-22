"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SendButtonProps {
  label?: string;
  sentLabel?: string;
  onSend?: () => void;
  className?: string;
}

type SendState = "idle" | "sending" | "sent";

export function SendButton({
  label = "Send message",
  sentLabel = "Sent",
  onSend,
  className,
}: SendButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [state, setState] = useState<SendState>("idle");

  const handleSend = () => {
    if (state !== "idle") return;
    setState("sending");
    onSend?.();

    window.setTimeout(() => {
      setState("sent");
      window.setTimeout(() => {
        setState("idle");
      }, 1400);
    }, 520);
  };

  return (
    <motion.button
      type="button"
      onClick={handleSend}
      whileTap={shouldReduceMotion || state !== "idle" ? undefined : { scale: 0.96 }}
      disabled={state === "sending"}
      aria-live="polite"
      className={cn(
        "relative inline-flex h-10 min-w-[138px] items-center justify-center gap-2 overflow-hidden rounded-lg px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:cursor-default dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
        state === "sent"
          ? "bg-emerald-600 text-white"
          : "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200",
        className
      )}
    >
      <span className="relative flex h-3.5 w-3.5 items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {state === "sent" ? (
            <motion.span
              key="check"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 24 }}
              className="inline-flex"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="plane"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -6, y: 6 }}
              animate={
                state === "sending" && !shouldReduceMotion
                  ? { opacity: 0, x: 24, y: -24, rotate: 18, scale: 0.8 }
                  : { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state === "sent" ? "sent" : "label"}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {state === "sent" ? sentLabel : state === "sending" ? "Sending…" : label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export default SendButton;
