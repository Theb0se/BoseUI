"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ApiQuotaCardProps {
  used?: number;
  limit?: number;
  resetLabel?: string;
  onUpgrade?: () => void;
  className?: string;
}

export function ApiQuotaCard({
  used = 78400,
  limit = 100000,
  resetLabel = "Resets in 6 days",
  onUpgrade,
  className,
}: ApiQuotaCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const pct = Math.min(100, (used / Math.max(1, limit)) * 100);
  const barTone =
    pct >= 92 ? "bg-rose-500" : pct >= 75 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <article className={cn("w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">API requests</h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">{resetLabel}</p>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-neutral-950 dark:text-white">
          {Math.round(pct)}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={used}
        aria-label="API request quota"
        className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800"
      >
        <motion.div
          initial={shouldReduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: pct / 100 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "0% 50%" }}
          className={cn("h-full w-full rounded-full", barTone)}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
          {used.toLocaleString()} / {limit.toLocaleString()}
        </span>
        <button
          type="button"
          onClick={onUpgrade}
          className="inline-flex items-center gap-0.5 font-medium text-neutral-950 transition-colors hover:text-rose-600 dark:text-white dark:hover:text-rose-400"
        >
          <span>Upgrade</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}

export default ApiQuotaCard;
