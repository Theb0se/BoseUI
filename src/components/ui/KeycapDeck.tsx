"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface KeycapItem {
  /** Visual key label (e.g. "⌘", "K", "Shift"). */
  label: string;
  /** KeyboardEvent.key or KeyboardEvent.code value to listen for. */
  matchKey: string;
  /** Optional width modifier ("sm" | "md" | "lg"). */
  size?: "sm" | "md" | "lg";
}

export interface KeycapDeckProps {
  /** Keys rendered in the mechanical shortcut deck. */
  keys?: KeycapItem[];
  /** Helper caption shown beneath the keycaps. */
  caption?: string;
  /** Tunable spring stiffness for keycap rebound. */
  stiffness?: number;
  /** Tunable spring damping for keycap rebound. */
  damping?: number;
  /** Callback fired when a keycap is pressed via pointer or keyboard. */
  onTrigger?: (key: KeycapItem) => void;
  /** Additional Tailwind CSS classes for the wrapper. */
  className?: string;
}

const DEFAULT_KEYS: KeycapItem[] = [
  { label: "⌘", matchKey: "Meta", size: "md" },
  { label: "K", matchKey: "k", size: "sm" },
  { label: "↵", matchKey: "Enter", size: "md" },
];

const SIZE_CLASSES: Record<NonNullable<KeycapItem["size"]>, string> = {
  sm: "min-w-[48px] px-3",
  md: "min-w-[60px] px-3.5",
  lg: "min-w-[96px] px-5",
};

/**
 * Sculpted mechanical keycap deck with realistic vertical press travel,
 * spring rebound, and live physical keyboard press highlighting.
 */
export function KeycapDeck({
  keys = DEFAULT_KEYS,
  caption = "Press keys on your keyboard or click to test",
  stiffness = 520,
  damping = 26,
  onTrigger,
  className,
}: KeycapDeckProps) {
  const shouldReduceMotion = useReducedMotion();
  const [pressedKeys, setPressedKeys] = useState<string[]>([]);

  useEffect(() => {
    const matches = (target: string, e: KeyboardEvent) =>
      e.key.toLowerCase() === target.toLowerCase() ||
      e.code.toLowerCase() === target.toLowerCase();

    const onKeyDown = (e: KeyboardEvent) => {
      const hit = keys.find((k) => matches(k.matchKey, e));
      if (!hit) return;
      setPressedKeys((prev) =>
        prev.includes(hit.matchKey) ? prev : [...prev, hit.matchKey]
      );
      onTrigger?.(hit);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const hit = keys.find((k) => matches(k.matchKey, e));
      if (!hit) return;
      setPressedKeys((prev) => prev.filter((k) => k !== hit.matchKey));
    };

    const onBlur = () => setPressedKeys([]);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [keys, onTrigger]);

  const setPointerPress = (keyItem: KeycapItem, active: boolean) => {
    setPressedKeys((prev) => {
      if (active) {
        onTrigger?.(keyItem);
        return prev.includes(keyItem.matchKey)
          ? prev
          : [...prev, keyItem.matchKey];
      }
      return prev.filter((k) => k !== keyItem.matchKey);
    });
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-2xl border border-black/10 bg-neutral-50 px-6 py-7 dark:border-white/10 dark:bg-neutral-950",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {keys.map((item) => {
          const isPressed = pressedKeys.includes(item.matchKey);
          const sizeClass = SIZE_CLASSES[item.size ?? "sm"];

          return (
            <div
              key={`${item.label}-${item.matchKey}`}
              className="relative rounded-xl bg-black/15 pb-1.5 dark:bg-white/10"
            >
              <motion.button
                type="button"
                aria-pressed={isPressed}
                onPointerDown={() => setPointerPress(item, true)}
                onPointerUp={() => setPointerPress(item, false)}
                onPointerLeave={() => setPointerPress(item, false)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    setPointerPress(item, true);
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    setPointerPress(item, false);
                  }
                }}
                animate={{
                  y: isPressed ? 4 : 0,
                }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness, damping }
                }
                className={cn(
                  "relative flex h-12 items-center justify-center rounded-xl border font-mono text-sm font-semibold select-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/50 focus-visible:ring-offset-2 dark:focus-visible:ring-white/50",
                  sizeClass,
                  isPressed
                    ? "border-black/30 bg-neutral-900 text-white dark:border-white/40 dark:bg-white dark:text-black"
                    : "border-black/15 bg-white text-neutral-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] hover:border-black/25 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:border-white/30"
                )}
              >
                {item.label}
              </motion.button>
            </div>
          );
        })}
      </div>

      {caption && (
        <p className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
          {caption}
        </p>
      )}
    </div>
  );
}
