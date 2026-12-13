"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MorphingChevronArrowProps {
  /** Whether the parent row/trigger is hovered or focused. */
  active?: boolean;
  /** Optional className for sizing and color. */
  className?: string;
}

const MORPH_SPRING = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.6,
} as const;

/**
 * Vector icon that rests as a right chevron (`>`) and smoothly morphs
 * into a right arrow (`→`) when `active` is true by sliding the head
 * forward while extending the horizontal stem from the apex.
 */
export function MorphingChevronArrow({
  active = false,
  className,
}: MorphingChevronArrowProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0 overflow-visible", className)}
    >
      <motion.g
        initial={false}
        animate={{
          x: shouldReduceMotion ? 0 : active ? 3 : 0,
        }}
        transition={shouldReduceMotion ? { duration: 0 } : MORPH_SPRING}
      >
        {/* Arrow shaft anchored at the chevron apex; unfurls backward on hover */}
        <motion.path
          d="M 14.75 12 L 2.25 12"
          initial={false}
          animate={{
            pathLength: active ? 1 : 0,
            opacity: active ? 1 : 0,
          }}
          transition={
            shouldReduceMotion
              ? { duration: 0.1 }
              : {
                  pathLength: MORPH_SPRING,
                  opacity: { duration: active ? 0.08 : 0.14 },
                }
          }
        />

        {/* Chevron head */}
        <path d="M 9.5 6.5 L 15 12 L 9.5 17.5" />
      </motion.g>
    </svg>
  );
}
