"use client";

import React from "react";
import { Star } from "lucide-react";
import { useGitHubStars } from "@/hooks/useGitHubStars";
import { cn } from "@/lib/utils";

export interface GitHubStarsCountProps {
  /** Renders the amber star icon before the count. Default: false */
  showIcon?: boolean;
  /** Optional wrapper class name */
  className?: string;
  /** Optional star icon class name */
  iconClassName?: string;
  /** Placeholder text when count is unavailable after loading. Default: null (hidden) */
  fallback?: string | null;
}

/**
 * Displays the live formatted GitHub stargazers count for BoseUI.
 */
export function GitHubStarsCount({
  showIcon = false,
  className,
  iconClassName,
  fallback = null,
}: GitHubStarsCountProps) {
  const { formatted, loading } = useGitHubStars();

  if (loading && !showIcon) {
    return null;
  }

  if (!formatted && !loading && fallback === null) {
    return null;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono tabular-nums",
        className
      )}
    >
      {showIcon && (
        <Star
          aria-hidden="true"
          className={cn(
            "h-3 w-3 shrink-0 fill-amber-400 text-amber-400",
            iconClassName
          )}
        />
      )}
      {loading ? (
        <span
          aria-label="Loading GitHub stars"
          className="inline-block h-2.5 w-5 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800"
        />
      ) : (
        <span>{formatted ?? fallback}</span>
      )}
    </span>
  );
}

export default GitHubStarsCount;
