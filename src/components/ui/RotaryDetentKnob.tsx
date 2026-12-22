"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

export interface RotaryDetentKnobProps {
  /** Controlled numeric value. */
  value?: number;
  /** Initial value when uncontrolled. Default: 64 */
  defaultValue?: number;
  /** Minimum value. Default: 0 */
  min?: number;
  /** Maximum value. Default: 100 */
  max?: number;
  /** Step increment for drag and keyboard. Default: 1 */
  step?: number;
  /** Number of radial tick marks around the dial. Default: 11 */
  ticks?: number;
  /** Visible and accessible label. Default: "Output Gain" */
  label?: string;
  /** Optional unit suffix. Default: "%" */
  unit?: string;
  /** Diameter of the knob dial in pixels. Default: 96 */
  size?: number;
  /** Disables interaction. Default: false */
  disabled?: boolean;
  /** Called whenever the value changes. */
  onValueChange?: (nextValue: number) => void;
  className?: string;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

const START_ANGLE = -135;
const END_ANGLE = 135;
const ANGLE_SPAN = END_ANGLE - START_ANGLE;

export function RotaryDetentKnob({
  value: controlledValue,
  defaultValue = 64,
  min = 0,
  max = 100,
  step = 1,
  ticks = 11,
  label = "Output Gain",
  unit = "%",
  size = 96,
  disabled = false,
  onValueChange,
  className,
}: RotaryDetentKnobProps) {
  const isControlled = controlledValue !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const dragStartRef = useRef<{ y: number; value: number } | null>(null);

  const [internalValue, setInternalValue] = useState(() =>
    clamp(defaultValue, min, max)
  );
  const [isDragging, setIsDragging] = useState(false);

  const currentValue = clamp(
    isControlled ? controlledValue : internalValue,
    min,
    max
  );
  const ratio = (currentValue - min) / Math.max(1e-6, max - min);
  const angle = START_ANGLE + ratio * ANGLE_SPAN;

  const angleMotion = useMotionValue(angle);
  const smoothAngle = useSpring(angleMotion, {
    stiffness: shouldReduceMotion ? 10000 : 380,
    damping: shouldReduceMotion ? 1000 : 28,
    mass: 0.45,
  });

  useEffect(() => {
    angleMotion.set(angle);
  }, [angle, angleMotion]);

  const commitValue = useCallback(
    (next: number) => {
      const snapped = Math.round(clamp(next, min, max) / step) * step;
      const clamped = clamp(snapped, min, max);
      if (!isControlled) setInternalValue(clamped);
      onValueChange?.(clamped);
    },
    [isControlled, max, min, onValueChange, step]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { y: e.clientY, value: currentValue };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || disabled) return;
    const deltaY = dragStartRef.current.y - e.clientY;
    const sensitivity = e.shiftKey ? 450 : 180;
    const deltaValue = (deltaY / sensitivity) * (max - min);
    commitValue(dragStartRef.current.value + deltaValue);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const handleDoubleClick = () => {
    if (disabled) return;
    commitValue(defaultValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const mult = e.shiftKey ? 5 : 1;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      commitValue(currentValue + step * mult);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      commitValue(currentValue - step * mult);
    } else if (e.key === "Home") {
      e.preventDefault();
      commitValue(min);
    } else if (e.key === "End") {
      e.preventDefault();
      commitValue(max);
    }
  };

  const dialRadius = size / 2;
  const tickRadius = dialRadius + 10;
  const containerSize = size + 32;

  return (
    <div
      className={cn(
        "inline-flex flex-col items-center gap-2 select-none",
        disabled && "opacity-55",
        className
      )}
    >
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-valuetext={`${currentValue}${unit}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        style={{ width: containerSize, height: containerSize }}
        className={cn(
          "relative flex touch-none items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
          disabled ? "cursor-not-allowed" : isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {/* Radial tick marks */}
        {Array.from({ length: ticks }).map((_, i) => {
          const tickRatio = ticks > 1 ? i / (ticks - 1) : 0;
          const tickDeg = START_ANGLE + tickRatio * ANGLE_SPAN;
          const active = tickRatio <= ratio + 0.001;
          return (
            <span
              key={i}
              aria-hidden="true"
              style={{
                transform: `rotate(${tickDeg}deg) translateY(-${tickRadius}px)`,
              }}
              className={cn(
                "pointer-events-none absolute h-2 w-0.5 rounded-full transition-colors",
                active
                  ? "bg-neutral-950 dark:bg-white"
                  : "bg-neutral-300 dark:bg-neutral-700"
              )}
            />
          );
        })}

        {/* Rotating knob cap */}
        <motion.div
          style={{ width: size, height: size, rotate: smoothAngle }}
          className={cn(
            "relative flex items-start justify-center rounded-full border border-neutral-300 bg-gradient-to-b from-white to-neutral-100 p-2.5 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.22)] transition-colors dark:border-neutral-700 dark:from-neutral-800 dark:to-neutral-950 dark:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.8)]",
            isDragging && "border-rose-500/70 dark:border-rose-400/70"
          )}
        >
          <span
            aria-hidden="true"
            className="h-3.5 w-1 rounded-full bg-rose-500 dark:bg-rose-400"
          />
        </motion.div>
      </div>

      <div className="flex flex-col items-center">
        <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
          {label}
        </span>
        <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
          {currentValue}
          {unit}
        </span>
      </div>
    </div>
  );
}

export default RotaryDetentKnob;
