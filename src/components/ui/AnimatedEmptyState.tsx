"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FolderOpen, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AnimatedEmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function AnimatedEmptyState({
  title = "No projects yet",
  description = "Create your first project to start organizing components and preview deployments.",
  actionLabel = "New project",
  onAction,
  icon,
  className,
}: AnimatedEmptyStateProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;

  return (
    <div
      className={cn(
        "flex w-full max-w-md flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/50 px-6 py-12 text-center dark:border-neutral-800 dark:bg-[#0c0c0e]",
        className
      )}
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
      >
        {icon ?? <FolderOpen className="h-5 w-5" />}
      </motion.div>

      <h3 className="mt-4 text-sm font-semibold text-neutral-950 dark:text-white">
        {title}
      </h3>
      <p className="mt-1.5 max-w-[36ch] text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
        {description}
      </p>

      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-neutral-950 ps-3 pe-3.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Plus size={14} strokeWidth={2} absoluteStrokeWidth />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}

export default AnimatedEmptyState;
