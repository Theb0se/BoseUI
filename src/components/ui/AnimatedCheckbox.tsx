"use client";

import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface AnimatedCheckboxProps {
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. Default: false */
  defaultChecked?: boolean;
  /** Called when the checked state changes. */
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label text. Default: "Email release notes" */
  label?: string;
  /** Optional helper description below the label. */
  description?: string;
  /** Disables interaction. Default: false */
  disabled?: boolean;
  className?: string;
}

export function AnimatedCheckbox({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  label = "Email release notes",
  description,
  disabled = false,
  className,
}: AnimatedCheckboxProps) {
  const isControlled = controlledChecked !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const id = useId();
  const descId = useId();

  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const checked = isControlled ? controlledChecked : internalChecked;

  const toggle = () => {
    if (disabled) return;
    const next = !checked;
    if (!isControlled) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  return (
    <label
      htmlFor={id}
      className={cn(
        "group inline-flex select-none items-start gap-3",
        disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer",
        className
      )}
    >
      <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-describedby={description ? descId : undefined}
          onChange={toggle}
          className="peer sr-only"
        />

        {/* Box */}
        <motion.span
          aria-hidden="true"
          animate={
            checked
              ? { scale: shouldReduceMotion ? 1 : [1, 0.92, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-rose-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white dark:peer-focus-visible:ring-offset-[#0a0a0a]",
            checked
              ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
              : "border-neutral-300 bg-white group-hover:border-neutral-500 dark:border-neutral-700 dark:bg-[#0d0d0f] dark:group-hover:border-neutral-500"
          )}
        >
          {/* Self-drawing SVG pen-stroke checkmark */}
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <motion.path
              d="M3.2 8.4L6.5 11.7L12.8 4.6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{
                pathLength: checked ? 1 : 0,
                opacity: checked ? 1 : 0,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : checked
                    ? { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0.12, ease: "easeIn" }
              }
            />
          </svg>
        </motion.span>
      </span>

      <span className="flex flex-col">
        <span className="text-sm font-medium leading-5 text-neutral-900 dark:text-neutral-100">
          {label}
        </span>
        {description && (
          <span
            id={descId}
            className="mt-0.5 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400"
          >
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

export default AnimatedCheckbox;
