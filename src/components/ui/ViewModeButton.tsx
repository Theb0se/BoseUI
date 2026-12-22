"use client";

import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Columns3, LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewMode = "list" | "grid" | "board";

export interface ViewModeOption {
  value: ViewMode;
  label: string;
}

export interface ViewModeButtonProps {
  value?: ViewMode;
  defaultValue?: ViewMode;
  options?: ViewModeOption[];
  onChange?: (mode: ViewMode) => void;
  className?: string;
}

const DEFAULT_OPTIONS: ViewModeOption[] = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
  { value: "board", label: "Board" },
];

const ICONS: Record<ViewMode, React.ComponentType<{ className?: string }>> = {
  list: List,
  grid: LayoutGrid,
  board: Columns3,
};

export function ViewModeButton({
  value: controlledValue,
  defaultValue = "grid",
  options = DEFAULT_OPTIONS,
  onChange,
  className,
}: ViewModeButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const pillId = useId();
  const [internalValue, setInternalValue] = useState<ViewMode>(defaultValue);

  const isControlled = controlledValue !== undefined;
  const active = isControlled ? controlledValue : internalValue;

  const select = (mode: ViewMode) => {
    if (!isControlled) setInternalValue(mode);
    onChange?.(mode);
  };

  return (
    <div
      role="radiogroup"
      aria-label="View mode"
      className={cn(
        "inline-flex items-center rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      {options.map((opt) => {
        const Icon = ICONS[opt.value];
        const isSelected = active === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={opt.label}
            onClick={() => select(opt.value)}
            className={cn(
              "relative inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
              isSelected
                ? "text-neutral-950 dark:text-white"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
            )}
          >
            {isSelected && (
              <motion.span
                layoutId={pillId}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 460, damping: 32 }
                }
                className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-neutral-800"
              />
            )}
            <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default ViewModeButton;
