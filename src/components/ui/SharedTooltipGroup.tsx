"use client";

import React, { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Copy, Download, Share2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TooltipAction {
  id: string;
  label: string;
  tooltip: string;
  icon: React.ReactNode;
}

export interface SharedTooltipGroupProps {
  items?: TooltipAction[];
  className?: string;
}

const DEFAULT_ITEMS: TooltipAction[] = [
  { id: "copy", label: "Copy link", tooltip: "Copy link (⌘C)", icon: <Copy className="h-4 w-4" /> },
  { id: "download", label: "Download", tooltip: "Download TSX source", icon: <Download className="h-4 w-4" /> },
  { id: "share", label: "Share", tooltip: "Share preview", icon: <Share2 className="h-4 w-4" /> },
  { id: "delete", label: "Delete", tooltip: "Move to trash", icon: <Trash2 className="h-4 w-4" /> },
];

export function SharedTooltipGroup({
  items = DEFAULT_ITEMS,
  className,
}: SharedTooltipGroupProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const [active, setActive] = useState<{ id: string; text: string; centerX: number } | null>(null);

  const show = (id: string, text: string, el: HTMLElement) => {
    const parent = containerRef.current;
    if (!parent) return;
    const pr = parent.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    setActive({
      id,
      text,
      centerX: er.left - pr.left + er.width / 2,
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseLeave={() => setActive(null)}
      className={cn(
        "relative inline-flex items-center gap-1 rounded-xl border border-neutral-200 bg-white p-1.5 pt-1.5 shadow-xs dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      {/* Single shared tooltip bubble morphing in position & width */}
      <AnimatePresence>
        {active && (
          <motion.div
            id={tooltipId}
            role="tooltip"
            layout
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.94 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              left: active.centerX,
            }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.95 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.08 }
                : { type: "spring", stiffness: 460, damping: 32 }
            }
            style={{ x: "-50%" }}
            className="pointer-events-none absolute -top-10 z-30 whitespace-nowrap rounded-lg bg-neutral-950 px-2.5 py-1 text-xs font-medium text-white shadow-md dark:bg-white dark:text-neutral-950"
          >
            <motion.span key={active.id} layout="position">
              {active.text}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {items.map((item) => {
        const isCurrent = active?.id === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-describedby={isCurrent ? tooltipId : undefined}
            onMouseEnter={(e) => show(item.id, item.tooltip, e.currentTarget)}
            onFocus={(e) => show(item.id, item.tooltip, e.currentTarget)}
            onBlur={() => setActive(null)}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white",
              isCurrent && "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white"
            )}
          >
            {item.icon}
          </button>
        );
      })}
    </div>
  );
}

export default SharedTooltipGroup;
