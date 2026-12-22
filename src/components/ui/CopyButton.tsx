"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyButtonProps {
  value?: string;
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  onCopy?: (value: string) => void;
  className?: string;
}

export function CopyButton({
  value = "npm install framer-motion",
  label = "Copy",
  copiedLabel = "Copied",
  iconOnly = false,
  onCopy,
  className,
}: CopyButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopied(true);
    onCopy?.(value);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
      aria-label={copied ? copiedLabel : label}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
        iconOnly ? "w-9 px-0" : "px-3.5",
        copied
          ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
          : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800",
        className
      )}
    >
      <span className="relative flex h-3.5 w-3.5 items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="check"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 520, damping: 24 }}
              className="inline-flex"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.14 }}
              className="inline-flex"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      {!iconOnly && (
        <span aria-live="polite">{copied ? copiedLabel : label}</span>
      )}
    </motion.button>
  );
}

export default CopyButton;
