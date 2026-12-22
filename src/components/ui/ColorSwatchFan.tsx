"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ColorSwatch {
  name: string;
  value: string;
}

export interface ColorSwatchFanProps {
  /** Swatch options rendered in the fan. */
  swatches?: ColorSwatch[];
  /** Controlled active swatch hex/CSS color value. */
  value?: string;
  /** Initial active swatch value when uncontrolled. */
  defaultValue?: string;
  /** Accessible label for the picker. Default: "Accent color" */
  label?: string;
  /** Display the active swatch name and hex code next to the trigger. Default: true */
  showLabel?: boolean;
  /** Layout geometry when expanded. Default: "row" */
  variant?: "row" | "arc";
  /** Collapse automatically after selecting a swatch. Default: true */
  closeOnSelect?: boolean;
  /** Disables interaction. Default: false */
  disabled?: boolean;
  /** Called whenever a swatch is selected. */
  onChange?: (swatch: ColorSwatch) => void;
  /** Spring stiffness coefficient. Default: 420 */
  stiffness?: number;
  /** Spring damping coefficient. Default: 28 */
  damping?: number;
  className?: string;
}

const DEFAULT_SWATCHES: ColorSwatch[] = [
  { name: "Rose", value: "#f43f5e" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Emerald", value: "#10b981" },
  { name: "Sky", value: "#0ea5e9" },
  { name: "Indigo", value: "#6366f1" },
  { name: "Graphite", value: "#18181b" },
];

export function ColorSwatchFan({
  swatches = DEFAULT_SWATCHES,
  value: controlledValue,
  defaultValue,
  label = "Accent color",
  showLabel = true,
  variant = "row",
  closeOnSelect = true,
  disabled = false,
  onChange,
  stiffness = 420,
  damping = 28,
  className,
}: ColorSwatchFanProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const ringId = useId();
  const groupId = useId();

  const fallbackValue = swatches[0]?.value ?? "#f43f5e";
  const [internalValue, setInternalValue] = useState(defaultValue ?? fallbackValue);
  const [open, setOpen] = useState(false);

  const activeValue = isControlled ? controlledValue : internalValue;
  const activeSwatch =
    swatches.find((s) => s.value.toLowerCase() === activeValue.toLowerCase()) ??
    swatches[0] ?? { name: "Custom", value: activeValue };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const spring = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness, damping };

  const handleSelect = (swatch: ColorSwatch) => {
    if (!isControlled) {
      setInternalValue(swatch.value);
    }
    onChange?.(swatch);
    if (closeOnSelect) {
      setOpen(false);
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative inline-flex flex-col items-center",
        disabled && "opacity-55",
        className
      )}
    >
      {/* Clean trigger button — stays fixed in place with zero layout shift */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={groupId}
        aria-label={`${label}: ${activeSwatch.name} (${activeSwatch.value}). ${open ? "Close" : "Open"} color picker`}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "group inline-flex h-10 items-center gap-2.5 rounded-full border border-neutral-200 bg-white pl-2 pr-3 text-sm shadow-xs transition-colors hover:border-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700",
          open && "border-neutral-400 dark:border-neutral-600",
          disabled && "cursor-not-allowed"
        )}
      >
        <span
          aria-hidden="true"
          className="h-5 w-5 shrink-0 rounded-full border border-black/10 transition-transform duration-150 group-hover:scale-105 dark:border-white/15"
          style={{ backgroundColor: activeSwatch.value }}
        />

        {showLabel && (
          <span className="flex items-baseline gap-2">
            <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
              {activeSwatch.name}
            </span>
            <span className="font-mono text-[11px] uppercase tabular-nums text-neutral-500 dark:text-neutral-400">
              {activeSwatch.value}
            </span>
          </span>
        )}

        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform duration-150",
            open && "rotate-180 text-neutral-700 dark:text-neutral-200"
          )}
        />
      </button>

      {/* Positioned swatch tray / arc — zero reflow of surrounding elements */}
      <AnimatePresence>
        {open && variant === "row" && (
          <motion.div
            id={groupId}
            role="radiogroup"
            aria-label={label}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-full z-30 mt-2.5 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-neutral-200 bg-white px-3 py-2 shadow-lg dark:border-neutral-800 dark:bg-[#0d0d0f]"
          >
            {swatches.map((swatch, index) => {
              const isSelected =
                swatch.value.toLowerCase() === activeSwatch.value.toLowerCase();

              return (
                <motion.button
                  key={`${swatch.name}-${swatch.value}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${swatch.name} (${swatch.value})`}
                  title={swatch.name}
                  onClick={() => handleSelect(swatch)}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.72 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.72 }
                  }
                  transition={{
                    ...spring,
                    delay: shouldReduceMotion ? 0 : index * 0.025,
                  }}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.12 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                  className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-white/15 dark:focus-visible:ring-offset-[#0d0d0f]"
                  style={{ backgroundColor: swatch.value }}
                >
                  {isSelected && (
                    <>
                      <motion.span
                        layoutId={`swatch-ring-${ringId}`}
                        transition={spring}
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[3px] rounded-full border-2 border-neutral-950 dark:border-white"
                      />
                      <Check className="h-3 w-3 stroke-[2.5] text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]" />
                    </>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {open && variant === "arc" && (
          <motion.div
            id={groupId}
            role="radiogroup"
            aria-label={label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute left-1/2 top-full z-30 h-24 w-48 -translate-x-1/2"
          >
            {swatches.map((swatch, index) => {
              const isSelected =
                swatch.value.toLowerCase() === activeSwatch.value.toLowerCase();

              // Symmetric lower fan — spacious spacing with zero overlap
              const count = Math.max(1, swatches.length - 1);
              const startAngle = 152;
              const endAngle = 28;
              const angleDeg = startAngle + ((endAngle - startAngle) * index) / count;
              const angleRad = (angleDeg * Math.PI) / 180;
              const radius = 78;
              const x = Math.cos(angleRad) * radius;
              const y = Math.sin(angleRad) * radius;

              return (
                <motion.button
                  key={`${swatch.name}-${swatch.value}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${swatch.name} (${swatch.value})`}
                  title={swatch.name}
                  onClick={() => handleSelect(swatch)}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: 0, y: 0, scale: 0.5 }
                  }
                  animate={{ opacity: 1, x, y, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: 0, y: 0, scale: 0.5 }
                  }
                  transition={{
                    ...spring,
                    delay: shouldReduceMotion ? 0 : index * 0.03,
                  }}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.14 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                  className="pointer-events-auto absolute left-1/2 top-2 -ml-3.5 flex h-7 w-7 items-center justify-center rounded-full border border-black/10 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-white/15 dark:focus-visible:ring-offset-[#0a0a0a]"
                  style={{ backgroundColor: swatch.value }}
                >
                  {isSelected && (
                    <>
                      <motion.span
                        layoutId={`swatch-ring-${ringId}`}
                        transition={spring}
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[3px] rounded-full border-2 border-neutral-950 dark:border-white"
                      />
                      <Check className="h-3.5 w-3.5 stroke-[2.5] text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]" />
                    </>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ColorSwatchFan;
