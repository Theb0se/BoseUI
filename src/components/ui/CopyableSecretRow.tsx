"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyableSecretRowProps {
  /** Label / environment variable name. Default: "API_KEY" */
  label?: string;
  /** Secret string value. Default: "bsui_demo_9f2k4x7m1p8q3r6t" */
  secret?: string;
  /** Optional hint shown on the left or below. */
  hint?: string;
  className?: string;
}

export function CopyableSecretRow({
  label = "API_KEY",
  secret = "bsui_demo_9f2k4x7m1p8q3r6t",
  hint = "Read-only key",
  className,
}: CopyableSecretRowProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const masked = `${secret.slice(0, 6)}${"•".repeat(Math.max(8, secret.length - 10))}${secret.slice(-4)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
    } catch {
      // Clipboard fallback ignored in restricted frames
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={cn(
        "flex w-full max-w-lg flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-medium text-neutral-950 dark:text-white">
            {label}
          </span>
          {hint && (
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {hint}
            </span>
          )}
        </div>
        <div className="mt-1 truncate font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-300">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={revealed ? "plain" : "masked"}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
              transition={{ duration: 0.12 }}
              className="inline-block"
            >
              {revealed ? secret : masked}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          aria-label={revealed ? `Hide ${label}` : `Reveal ${label}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:border-neutral-300 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
        >
          {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label}`}
          className="inline-flex h-8 min-w-[74px] items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-300 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default CopyableSecretRow;
