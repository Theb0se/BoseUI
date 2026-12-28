"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  color: string;
}

export interface ContextChartCardProps {
  /** Card title. Default: "Context window" */
  title?: string;
  /** Model or session subtitle. Default: "200k token limit" */
  subtitle?: string;
  /** Total context capacity in tokens. Default: 200000 */
  totalTokens?: number;
  /** Breakdown segments summing up to used tokens. */
  segments?: ContextSegment[];
  className?: string;
}

const DEFAULT_SEGMENTS: ContextSegment[] = [
  { id: "system", label: "System prompt", tokens: 12400, color: "#64748b" },
  { id: "files", label: "Attached files", tokens: 48200, color: "#f43f5e" },
  { id: "messages", label: "Conversation", tokens: 56800, color: "#0ea5e9" },
  { id: "tools", label: "Tool outputs", tokens: 19600, color: "#f59e0b" },
];

function formatTokens(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  return String(n);
}

export function ContextChartCard({
  title = "Context window",
  subtitle = "200k token limit",
  totalTokens = 200000,
  segments = DEFAULT_SEGMENTS,
  className,
}: ContextChartCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [activeId, setActiveId] = useState<string | null>(null);

  const safeTotal = Math.max(1, totalTokens);
  const usedTokens = segments.reduce((sum, s) => sum + Math.max(0, s.tokens), 0);
  const availableTokens = Math.max(0, safeTotal - usedTokens);
  const usedPct = Math.min(100, (usedTokens / safeTotal) * 100);

  const activeSegment = segments.find((s) => s.id === activeId) ?? null;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={cn(
        "w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            {subtitle}
          </p>
        </div>

        <div className="text-right">
          <div
            className={cn(
              "font-mono text-lg font-semibold leading-none tabular-nums",
              usedPct >= 95
                ? "text-rose-600 dark:text-rose-400"
                : usedPct >= 80
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-neutral-950 dark:text-white"
            )}
          >
            {Math.round(usedPct)}%
          </div>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
            {formatTokens(usedTokens)} / {formatTokens(safeTotal)}
          </p>
        </div>
      </div>

      {/* Segmented stacked bar */}
      <div
        role="img"
        aria-label={`${Math.round(usedPct)}% of ${formatTokens(safeTotal)} tokens used`}
        className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800/90"
        onMouseLeave={() => setActiveId(null)}
      >
        {segments.map((seg, i) => {
          const share = Math.max(0, (seg.tokens / safeTotal) * 100);
          const dimmed = activeId !== null && activeId !== seg.id;
          return (
            <motion.button
              key={seg.id}
              type="button"
              onMouseEnter={() => setActiveId(seg.id)}
              onFocus={() => setActiveId(seg.id)}
              onBlur={() => setActiveId(null)}
              aria-label={`${seg.label}: ${formatTokens(seg.tokens)} tokens (${share.toFixed(1)}%)`}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: dimmed ? 0.3 : 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.25, delay: i * 0.04 }
              }
              style={{
                width: `${share}%`,
                backgroundColor: seg.color,
              }}
              className={cn(
                "h-full shrink-0 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white",
                i > 0 && "border-l border-white/60 dark:border-[#0d0d0f]"
              )}
            />
          );
        })}
      </div>

      {/* Active segment hint */}
      <div className="mt-2 min-h-[1rem] font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
        {activeSegment ? (
          <span>
            {activeSegment.label}:{" "}
            <strong className="font-medium text-neutral-900 dark:text-neutral-100">
              {formatTokens(activeSegment.tokens)}
            </strong>{" "}
            ({((activeSegment.tokens / safeTotal) * 100).toFixed(1)}%)
          </span>
        ) : (
          <span>{formatTokens(availableTokens)} remaining</span>
        )}
      </div>

      {/* Breakdown legend */}
      <ul
        className="mt-3 divide-y divide-neutral-100 border-t border-neutral-100 dark:divide-neutral-800/80 dark:border-neutral-800/80"
        onMouseLeave={() => setActiveId(null)}
      >
        {segments.map((seg) => {
          const share = (seg.tokens / safeTotal) * 100;
          const active = activeId === seg.id;
          return (
            <li key={seg.id}>
              <button
                type="button"
                onMouseEnter={() => setActiveId(seg.id)}
                onFocus={() => setActiveId(seg.id)}
                onBlur={() => setActiveId(null)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                  active
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-600 dark:text-neutral-400"
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className={cn("truncate", active && "font-medium")}>
                    {seg.label}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3 font-mono tabular-nums">
                  <span>{formatTokens(seg.tokens)}</span>
                  <span className="w-10 text-right text-neutral-400 dark:text-neutral-500">
                    {share.toFixed(1)}%
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </motion.article>
  );
}

export default ContextChartCard;
