"use client";

import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SpringToggleSwitchProps {
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. Default: true */
  defaultChecked?: boolean;
  /** Called whenever the toggle flips. */
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label copy. Default: "Auto-save drafts" */
  label?: string;
  /** Optional supporting helper line. */
  description?: string;
  /** Size preset. Default: "md" */
  size?: "sm" | "md" | "lg";
  /** Disables interaction. Default: false */
  disabled?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { track: "h-5 w-9 p-0.5", thumb: "h-4 w-4", travel: 16 },
  md: { track: "h-6 w-11 p-0.5", thumb: "h-5 w-5", travel: 20 },
  lg: { track: "h-7 w-[52px] p-0.5", thumb: "h-6 w-6", travel: 24 },
} as const;

export function SpringToggleSwitch({
  checked: controlledChecked,
  defaultChecked = true,
  onCheckedChange,
  label = "Auto-save drafts",
  description,
  size = "md",
  disabled = false,
  className,
}: SpringToggleSwitchProps) {
  const isControlled = controlledChecked !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const id = useId();
  const descId = useId();

  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const [stretchKey, setStretchKey] = useState(0);

  const checked = isControlled ? controlledChecked : internalChecked;
  const dims = SIZE_MAP[size];

  const toggle = () => {
    if (disabled) return;
    const next = !checked;
    if (!isControlled) setInternalChecked(next);
    setStretchKey((k) => k + 1);
    onCheckedChange?.(next);
  };

  return (
    <div
      className={cn(
        "inline-flex items-start justify-between gap-4",
        disabled && "opacity-55",
        className
      )}
    >
      {(label || description) && (
        <label
          htmlFor={id}
          className={cn(
            "flex flex-col select-none",
            disabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {label && (
            <span className="text-sm font-medium leading-5 text-neutral-900 dark:text-neutral-100">
              {label}
            </span>
          )}
          {description && (
            <span
              id={descId}
              className="mt-0.5 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400"
            >
              {description}
            </span>
          )}
        </label>
      )}

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? descId : undefined}
        disabled={disabled}
        onClick={toggle}
        className={cn(
          "relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a0a0a]",
          dims.track,
          checked
            ? "bg-neutral-950 dark:bg-white"
            : "bg-neutral-200 dark:bg-neutral-800",
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        )}
      >
        <motion.span
          aria-hidden="true"
          animate={{ x: checked ? dims.travel : 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 520, damping: 32 }
          }
          className={cn("inline-flex items-center justify-center", dims.thumb)}
        >
          <motion.span
            key={stretchKey}
            initial={shouldReduceMotion ? false : { scaleX: 1.26, scaleY: 0.86 }}
            animate={{ scaleX: 1, scaleY: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            className={cn(
              "h-full w-full rounded-full shadow-sm",
              checked
                ? "bg-white dark:bg-neutral-950"
                : "bg-white dark:bg-neutral-300"
            )}
          />
        </motion.span>
      </button>
    </div>
  );
}

export default SpringToggleSwitch;
