"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Loader2, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

export type SyncState = "saved" | "saving" | "offline";

export interface SyncStatusPillProps {
  /** Controlled status. */
  status?: SyncState;
  /** Interactive demo state selector when uncontrolled. Default: true */
  interactive?: boolean;
  className?: string;
}

const CONFIG: Record<SyncState, { label: string; icon: React.ReactNode; tone: string }> = {
  saved: {
    label: "Saved",
    icon: <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />,
    tone: "text-neutral-700 dark:text-neutral-200",
  },
  saving: {
    label: "Saving changes…",
    icon: <Loader2 className="h-3.5 w-3.5 animate-spin text-neutral-500 dark:text-neutral-400" />,
    tone: "text-neutral-700 dark:text-neutral-200",
  },
  offline: {
    label: "Offline",
    icon: <WifiOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />,
    tone: "text-amber-700 dark:text-amber-300",
  },
};

export function SyncStatusPill({
  status: controlledStatus,
  interactive = true,
  className,
}: SyncStatusPillProps) {
  const isControlled = controlledStatus !== undefined;
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [internal, setInternal] = useState<SyncState>("saved");

  const status = isControlled ? controlledStatus : internal;
  const cfg = CONFIG[status];

  const cycle = () => {
    if (isControlled || !interactive) return;
    setInternal((s) => (s === "saved" ? "saving" : s === "saving" ? "offline" : "saved"));
  };

  return (
    <motion.button
      type="button"
      layout
      onClick={cycle}
      role="status"
      aria-live="polite"
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 420, damping: 32 }
      }
      className={cn(
        "inline-flex h-8 items-center gap-2 overflow-hidden rounded-full border border-neutral-200 bg-white px-3 text-xs font-medium shadow-xs transition-colors hover:border-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700",
        cfg.tone,
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.14 }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          {cfg.icon}
          <span>{cfg.label}</span>
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export default SyncStatusPill;
