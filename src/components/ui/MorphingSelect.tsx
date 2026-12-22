"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

export interface MorphingSelectProps {
  options?: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

const DEFAULT_OPTIONS: SelectOption[] = [
  { value: "nextjs", label: "Next.js App Router", hint: "SSR" },
  { value: "vite", label: "Vite + React", hint: "SPA" },
  { value: "remix", label: "React Router 7", hint: "Fullstack" },
  { value: "astro", label: "Astro Islands", hint: "Static" },
];

export function MorphingSelect({
  options = DEFAULT_OPTIONS,
  value: controlledValue,
  defaultValue,
  onValueChange,
  label = "Framework",
  placeholder = "Choose a framework",
  className,
}: MorphingSelectProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const sharedId = useId();

  const [internalValue, setInternalValue] = useState(
    defaultValue ?? options[0]?.value ?? ""
  );
  const [open, setOpen] = useState(false);

  const selectedValue = isControlled ? controlledValue : internalValue;
  const selected = options.find((o) => o.value === selectedValue);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <div ref={containerRef} className={cn("relative w-full max-w-xs", className)}>
      <span className="mb-1.5 block text-xs font-medium text-neutral-500 dark:text-neutral-400">
        {label}
      </span>

      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-[#0d0d0f]",
          open
            ? "border-neutral-900 dark:border-white"
            : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
        )}
      >
        <span className="min-w-0 truncate font-medium text-neutral-950 dark:text-white">
          {selected ? (
            <motion.span
              key={selected.value}
              layoutId={`select-label-${sharedId}-${selected.value}`}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 32 }
              }
              className="inline-block"
            >
              {selected.label}
            </motion.span>
          ) : (
            <span className="font-normal text-neutral-400">{placeholder}</span>
          )}
        </span>

        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-150",
            open && "rotate-180 text-neutral-900 dark:text-white"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label={label}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-60 overflow-y-auto overscroll-contain rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg dark:border-neutral-800 dark:bg-[#0d0d0f]"
          >
            {options.map((opt) => {
              const isSelected = opt.value === selectedValue;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => choose(opt.value)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                      isSelected
                        ? "bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white"
                        : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-900"
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span className="flex shrink-0 items-center gap-2">
                      {opt.hint && (
                        <span className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
                          {opt.hint}
                        </span>
                      )}
                      {isSelected && <Check className="h-3.5 w-3.5 text-neutral-950 dark:text-white" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MorphingSelect;
