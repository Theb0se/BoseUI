"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyInputProps {
  /** Text copied to clipboard. Default: "npx shadcn@latest add https://boseui.site/r/spring-toggle-switch.json" */
  value?: string;
  /** Optional visible label above the field. Default: "Install command" */
  label?: string;
  /** Use monospace font for CLI commands or URLs. Default: true */
  mono?: boolean;
  /** Called after a copy attempt completes. */
  onCopy?: (value: string) => void;
  className?: string;
}

export function CopyInput({
  value = "npx shadcn@latest add https://boseui.site/r/spring-toggle-switch.json",
  label = "Install command",
  mono = true,
  onCopy,
  className,
}: CopyInputProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const inputId = useId();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback ignored in restricted environments
    }
    setCopied(true);
    onCopy?.(value);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={cn("w-full max-w-lg space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-neutral-600 dark:text-neutral-400"
        >
          {label}
        </label>
      )}

      <div
        className={cn(
          "flex h-10 w-full items-center gap-2 rounded-lg border bg-white pl-3 pr-1.5 transition-colors dark:bg-[#0d0d0f]",
          copied
            ? "border-emerald-500/70 ring-2 ring-emerald-500/15"
            : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
        )}
      >
        <input
          id={inputId}
          type="text"
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-xs text-neutral-900 focus:outline-none dark:text-neutral-100",
            mono && "font-mono"
          )}
        />

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied" : `Copy ${label}`}
          className={cn(
            "inline-flex h-7 min-w-[74px] shrink-0 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
            copied
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="check"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.12 }}
                className="inline-flex items-center gap-1"
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
                <span>Copied</span>
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.12 }}
                className="inline-flex items-center gap-1"
              >
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
}

export default CopyInput;
