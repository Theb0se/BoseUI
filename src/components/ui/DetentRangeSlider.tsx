"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface DetentRangeSliderProps {
  /** Controlled numeric value. */
  value?: number;
  /** Initial value when uncontrolled. Default: 50 */
  defaultValue?: number;
  /** Minimum value. Default: 0 */
  min?: number;
  /** Maximum value. Default: 100 */
  max?: number;
  /** Increment step for keyboard and continuous dragging. Default: 1 */
  step?: number;
  /** Magnetic detent values rendered as subtle tick marks. Default: [0, 25, 50, 75, 100] */
  detents?: number[];
  /** Distance (in value units) within which pointer drags snap to a detent. Default: 3 */
  snapThreshold?: number;
  /** Accessible and visible label. Default: "Damping" */
  label?: string;
  /** Optional unit suffix displayed in the readout and tooltip. Default: "%" */
  unit?: string;
  /** Disables pointer and keyboard interaction. Default: false */
  disabled?: boolean;
  /** Called whenever the value changes. */
  onValueChange?: (nextValue: number) => void;
  /** Spring stiffness coefficient for thumb motion. Default: 420 */
  stiffness?: number;
  /** Spring damping coefficient for thumb motion. Default: 30 */
  damping?: number;
  className?: string;
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function roundToStep(val: number, step: number) {
  const precision = (step.toString().split(".")[1] || "").length;
  const rounded = Math.round(val / step) * step;
  return Number(rounded.toFixed(precision));
}

export function DetentRangeSlider({
  value: controlledValue,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  detents = [0, 25, 50, 75, 100],
  snapThreshold = 3,
  label = "Damping",
  unit = "%",
  disabled = false,
  onValueChange,
  stiffness = 420,
  damping = 30,
  className,
}: DetentRangeSliderProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);

  const [internalValue, setInternalValue] = useState(() =>
    clamp(defaultValue, min, max)
  );
  const currentValue = clamp(
    isControlled ? controlledValue : internalValue,
    min,
    max
  );

  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [activeDetent, setActiveDetent] = useState<number | null>(null);

  const span = Math.max(1e-6, max - min);
  const pct = ((currentValue - min) / span) * 100;

  const progressPct = useMotionValue(pct);
  const smoothPct = useSpring(progressPct, {
    stiffness: shouldReduceMotion ? 10000 : stiffness,
    damping: shouldReduceMotion ? 1000 : damping,
    mass: 0.45,
  });

  const dragVelocity = useVelocity(progressPct);
  const rawTilt = useTransform(dragVelocity, [-180, 0, 180], [-14, 0, 14]);
  const tooltipTilt = useSpring(rawTilt, {
    stiffness: 360,
    damping: 26,
    mass: 0.5,
  });

  const fillWidth = useTransform(smoothPct, (v) => `${clamp(v, 0, 100)}%`);
  const thumbLeft = useTransform(smoothPct, (v) => `${clamp(v, 0, 100)}%`);

  useEffect(() => {
    progressPct.set(pct);
  }, [pct, progressPct]);

  const commitValue = useCallback(
    (next: number, snappedDetent: number | null = null) => {
      const clamped = clamp(next, min, max);
      setActiveDetent(snappedDetent);
      if (!isControlled) {
        setInternalValue(clamped);
      }
      onValueChange?.(clamped);
    },
    [isControlled, max, min, onValueChange]
  );

  const updateFromClientX = useCallback(
    (clientX: number) => {
      if (!trackRef.current || disabled) return;
      const rect = trackRef.current.getBoundingClientRect();
      const ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
      const rawValue = min + ratio * span;

      let nextValue = roundToStep(rawValue, step);
      let snapped: number | null = null;

      for (const detent of detents) {
        if (Math.abs(rawValue - detent) <= snapThreshold) {
          nextValue = clamp(detent, min, max);
          snapped = nextValue;
          break;
        }
      }

      commitValue(nextValue, snapped);
    },
    [commitValue, detents, disabled, max, min, snapThreshold, span, step]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const multiplier = e.shiftKey ? 5 : 1;
    let next: number | null = null;

    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      next = currentValue + step * multiplier;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      next = currentValue - step * multiplier;
    } else if (e.key === "Home") {
      next = min;
    } else if (e.key === "End") {
      next = max;
    }

    if (next !== null) {
      e.preventDefault();
      const clamped = roundToStep(clamp(next, min, max), step);
      const matched = detents.includes(clamped) ? clamped : null;
      commitValue(clamped, matched);
    }
  };

  const showTooltip = isDragging || isFocused;

  return (
    <div
      className={cn(
        "w-full max-w-md select-none",
        disabled && "opacity-55",
        className
      )}
    >
      {/* Label & numeric readout */}
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
          {label}
        </span>
        <span className="font-mono text-xs font-medium tabular-nums text-neutral-600 dark:text-neutral-400">
          {currentValue}
          {unit}
        </span>
      </div>

      {/* Track area */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-valuetext={`${currentValue}${unit}`}
        aria-disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={cn(
          "relative flex h-9 touch-none items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a0a0a]",
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        )}
      >
        {/* Background rail */}
        <div className="relative h-1.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-800">
          {/* Active fill */}
          <motion.div
            style={{ width: fillWidth }}
            className="absolute inset-y-0 left-0 rounded-full bg-neutral-950 dark:bg-white"
          />

          {/* Detent ticks */}
          {detents.map((detent) => {
            const detentPct = ((detent - min) / span) * 100;
            if (detentPct < 0 || detentPct > 100) return null;
            const passed = currentValue >= detent;
            const isSnapped = activeDetent === detent;
            return (
              <span
                key={detent}
                aria-hidden="true"
                style={{ left: `${detentPct}%` }}
                className={cn(
                  "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150",
                  isSnapped ? "h-2.5 w-2.5" : "h-1.5 w-1.5",
                  passed
                    ? "bg-white dark:bg-neutral-950"
                    : "bg-neutral-400/70 dark:bg-neutral-600"
                )}
              />
            );
          })}
        </div>

        {/* Thumb + velocity-tilted tooltip */}
        <motion.div
          style={{ left: thumbLeft }}
          className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <AnimatePresence>
            {showTooltip && (
              <motion.div
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 6, scale: 0.9 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 4, scale: 0.92 }
                }
                transition={{ duration: 0.14 }}
                style={
                  shouldReduceMotion
                    ? undefined
                    : { rotate: tooltipTilt, transformOrigin: "50% 100%" }
                }
                className="absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-neutral-950 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-white shadow-sm dark:bg-white dark:text-neutral-950"
              >
                {currentValue}
                {unit}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : { scale: isDragging ? 1.18 : 1 }
            }
            transition={{ type: "spring", stiffness: 500, damping: 28 }}
            className={cn(
              "h-5 w-5 rounded-full border-2 border-neutral-950 bg-white shadow-sm transition-shadow dark:border-white dark:bg-neutral-950",
              isDragging && "ring-4 ring-rose-500/20"
            )}
          />
        </motion.div>
      </div>

      {/* Subtle detent value labels */}
      {detents.length > 0 && (
        <div className="relative mt-1 h-4" aria-hidden="true">
          {detents.map((detent) => {
            const detentPct = ((detent - min) / span) * 100;
            if (detentPct < 0 || detentPct > 100) return null;
            const isActive = Math.abs(currentValue - detent) < 0.001;
            return (
              <button
                key={detent}
                type="button"
                tabIndex={-1}
                disabled={disabled}
                onClick={() => commitValue(detent, detent)}
                style={{ left: `${detentPct}%` }}
                className={cn(
                  "absolute -translate-x-1/2 font-mono text-[10px] tabular-nums transition-colors",
                  isActive
                    ? "font-medium text-neutral-950 dark:text-white"
                    : "text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300"
                )}
              >
                {detent}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default DetentRangeSlider;
