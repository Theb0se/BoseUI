"use client";

import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface ElasticRadioGroupProps {
  /** Selectable radio options. */
  options?: RadioOption[];
  /** Controlled active value. */
  value?: string;
  /** Initial active value when uncontrolled. */
  defaultValue?: string;
  /** Called when the selected option changes. */
  onValueChange?: (value: string) => void;
  /** Accessible group label. Default: "Release channel" */
  label?: string;
  className?: string;
}

const DEFAULT_OPTIONS: RadioOption[] = [
  { value: "stable", label: "Stable", description: "Recommended for production apps" },
  { value: "beta", label: "Beta", description: "Preview upcoming releases early" },
  { value: "canary", label: "Canary", description: "Latest commits from main" },
];

export function ElasticRadioGroup({
  options = DEFAULT_OPTIONS,
  value: controlledValue,
  defaultValue,
  onValueChange,
  label = "Release channel",
  className,
}: ElasticRadioGroupProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const groupId = useId();
  const dotId = useId();

  const [internalValue, setInternalValue] = useState(
    defaultValue ?? options[0]?.value ?? ""
  );
  const [stretchKey, setStretchKey] = useState(0);

  const selectedValue = isControlled ? controlledValue : internalValue;

  const select = (next: string) => {
    if (next === selectedValue) return;
    if (!isControlled) setInternalValue(next);
    setStretchKey((k) => k + 1);
    onValueChange?.(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = options.findIndex((o) => o.value === selectedValue);
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = options[(idx + 1) % options.length];
      if (next) select(next.value);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = options[(idx - 1 + options.length) % options.length];
      if (prev) select(prev.value);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className={cn("w-full max-w-sm space-y-2", className)}
    >
      <div className="mb-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
        {label}
      </div>

      {options.map((opt) => {
        const checked = opt.value === selectedValue;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={checked}
            id={`${groupId}-${opt.value}`}
            onClick={() => select(opt.value)}
            className={cn(
              "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
              checked
                ? "border-neutral-950 bg-neutral-50 dark:border-white dark:bg-neutral-900/70"
                : "border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700"
            )}
          >
            {/* Outer radio ring */}
            <span
              aria-hidden="true"
              className={cn(
                "relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                checked
                  ? "border-neutral-950 dark:border-white"
                  : "border-neutral-300 dark:border-neutral-700"
              )}
            >
              {checked && (
                <motion.span
                  layoutId={`radio-dot-${dotId}`}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 28 }
                  }
                  className="flex h-2 w-2 items-center justify-center"
                >
                  <motion.span
                    key={stretchKey}
                    initial={shouldReduceMotion ? false : { scaleY: 1.65, scaleX: 0.72 }}
                    animate={{ scaleY: 1, scaleX: 1 }}
                    transition={{ type: "spring", stiffness: 520, damping: 22 }}
                    className="h-2 w-2 rounded-full bg-neutral-950 dark:bg-white"
                  />
                </motion.span>
              )}
            </span>

            <span className="flex flex-col">
              <span className="text-sm font-medium leading-5 text-neutral-950 dark:text-white">
                {opt.label}
              </span>
              {opt.description && (
                <span className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {opt.description}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default ElasticRadioGroup;
