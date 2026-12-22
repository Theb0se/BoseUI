"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FollowButtonProps {
  following?: boolean;
  defaultFollowing?: boolean;
  onFollowingChange?: (following: boolean) => void;
  className?: string;
}

export function FollowButton({
  following: controlledFollowing,
  defaultFollowing = false,
  onFollowingChange,
  className,
}: FollowButtonProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internalFollowing, setInternalFollowing] = useState(defaultFollowing);
  const [hovered, setHovered] = useState(false);

  const isControlled = controlledFollowing !== undefined;
  const isFollowing = isControlled ? controlledFollowing : internalFollowing;

  const toggle = () => {
    const next = !isFollowing;
    if (!isControlled) setInternalFollowing(next);
    onFollowingChange?.(next);
  };

  const stateKey = isFollowing ? (hovered ? "unfollow" : "following") : "follow";

  return (
    <motion.button
      type="button"
      layout
      onClick={toggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
      aria-pressed={isFollowing}
      transition={{ layout: { type: "spring", stiffness: 460, damping: 32 } }}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-950",
        stateKey === "follow" &&
          "border-neutral-950 bg-neutral-950 text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200",
        stateKey === "following" &&
          "border-neutral-200 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white",
        stateKey === "unfollow" &&
          "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300",
        className
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={stateKey}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          {stateKey === "follow" && (
            <>
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Follow
            </>
          )}
          {stateKey === "following" && (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Following
            </>
          )}
          {stateKey === "unfollow" && "Unfollow"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export default FollowButton;
