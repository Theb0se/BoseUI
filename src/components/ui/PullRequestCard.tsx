"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GitMerge, GitPullRequest, GitPullRequestDraft } from "lucide-react";
import { cn } from "@/lib/utils";

export type PullRequestStatus = "open" | "merged" | "draft";

export interface Reviewer {
  initials: string;
  name: string;
  bg: string;
}

export interface PullRequestCardProps {
  number?: number;
  title?: string;
  author?: string;
  branch?: string;
  status?: PullRequestStatus;
  additions?: number;
  deletions?: number;
  reviewers?: Reviewer[];
  className?: string;
}

const DEFAULT_REVIEWERS: Reviewer[] = [
  { initials: "ER", name: "Elena Rostova", bg: "bg-indigo-600" },
  { initials: "MC", name: "Marcus Chen", bg: "bg-emerald-600" },
  { initials: "SP", name: "Sora Patel", bg: "bg-rose-500" },
];

const STATUS_CONFIG: Record<
  PullRequestStatus,
  { label: string; icon: React.ComponentType<{ className?: string }>; badge: string }
> = {
  open: {
    label: "Open",
    icon: GitPullRequest,
    badge: "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  merged: {
    label: "Merged",
    icon: GitMerge,
    badge: "bg-violet-500/12 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
  },
  draft: {
    label: "Draft",
    icon: GitPullRequestDraft,
    badge: "bg-neutral-500/12 text-neutral-600 dark:bg-neutral-400/15 dark:text-neutral-300",
  },
};

export function PullRequestCard({
  number = 184,
  title = "Refine AddToCartButton morph timing and reduced motion",
  author = "risha",
  branch = "feat/cart-morph",
  status = "open",
  additions = 142,
  deletions = 38,
  reviewers = DEFAULT_REVIEWERS,
  className,
}: PullRequestCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [hovered, setHovered] = useState(false);

  const meta = STATUS_CONFIG[status];
  const Icon = meta.icon;
  const total = Math.max(1, additions + deletions);
  const addPct = Math.round((additions / total) * 100);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-snug tracking-tight text-neutral-950 dark:text-white">
            {title}
            <span className="ml-1.5 font-normal tabular-nums text-neutral-400 dark:text-neutral-500">
              #{number}
            </span>
          </h3>
          <p className="mt-1 truncate text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">
              {author}
            </span>{" "}
            wants to merge{" "}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
              {branch}
            </code>
          </p>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
            meta.badge
          )}
        >
          <Icon className="h-3 w-3" aria-hidden="true" />
          {meta.label}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-neutral-100 pt-3.5 dark:border-neutral-800/80">
        {/* Mini diff bar */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
            +{additions}
          </span>
          <span className="text-xs font-medium tabular-nums text-rose-600 dark:text-rose-400">
            −{deletions}
          </span>
          <div className="flex h-1.5 w-20 overflow-hidden rounded-full bg-rose-500/75 dark:bg-rose-400/70">
            <div
              className="h-full bg-emerald-500 dark:bg-emerald-400"
              style={{ width: `${addPct}%` }}
            />
          </div>
        </div>

        {/* Reviewer avatars that fan gently on hover */}
        <div className="flex items-center" aria-label="Reviewers">
          {reviewers.map((reviewer, idx) => {
            const offset = hovered && !shouldReduceMotion ? idx * 4 : idx * -8;
            return (
              <motion.span
                key={reviewer.name}
                title={reviewer.name}
                animate={{ x: offset }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                style={{ zIndex: reviewers.length - idx }}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold text-white dark:border-[#0d0d0f]",
                  reviewer.bg
                )}
              >
                {reviewer.initials}
              </motion.span>
            );
          })}
        </div>
      </div>
    </article>
  );
}

export default PullRequestCard;
