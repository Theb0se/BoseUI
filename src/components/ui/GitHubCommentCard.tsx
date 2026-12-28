"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GitHubReaction {
  emoji: string;
  label: string;
  count: number;
  reacted?: boolean;
}

export interface GitHubCommentCardProps {
  author?: string;
  initials?: string;
  avatarBg?: string;
  badge?: string;
  timestamp?: string;
  body?: string;
  codeBlock?: string;
  reactions?: GitHubReaction[];
  className?: string;
}

const DEFAULT_REACTIONS: GitHubReaction[] = [
  { emoji: "👍", label: "thumbs up", count: 8, reacted: false },
  { emoji: "🚀", label: "rocket", count: 5, reacted: true },
  { emoji: "❤️", label: "heart", count: 3, reacted: false },
];

export function GitHubCommentCard({
  author = "theb0se",
  initials = "TB",
  avatarBg = "bg-neutral-800 dark:bg-neutral-200 dark:text-neutral-950",
  badge = "Owner",
  timestamp = "commented 2h ago",
  body = "Good catch on the reduced-motion fallback. I updated the transition to fall back cleanly to an opacity fade:",
  codeBlock = `const transition = shouldReduceMotion ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 32 };`,
  reactions = DEFAULT_REACTIONS,
  className,
}: GitHubCommentCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [items, setItems] = useState<GitHubReaction[]>(reactions);

  const toggle = (emoji: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.emoji === emoji
          ? {
              ...item,
              reacted: !item.reacted,
              count: item.reacted ? item.count - 1 : item.count + 1,
            }
          : item
      )
    );
  };

  return (
    <article
      className={cn(
        "w-full max-w-md overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0d1117]",
        className
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs dark:border-neutral-800 dark:bg-[#161b22]">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white",
              avatarBg
            )}
            aria-hidden="true"
          >
            {initials}
          </span>
          <span className="truncate font-semibold text-neutral-950 dark:text-white">
            {author}
          </span>
          <span className="shrink-0 text-neutral-500 dark:text-neutral-400">
            {timestamp}
          </span>
        </div>

        {badge && (
          <span className="shrink-0 rounded-full border border-neutral-300 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
            {badge}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <p className="text-[13px] leading-relaxed text-neutral-800 dark:text-neutral-200">
          {body}
        </p>

        {codeBlock && (
          <pre className="mt-3 overflow-x-auto rounded-lg border border-neutral-200 bg-neutral-50 p-3 font-mono text-[11px] leading-relaxed text-neutral-800 dark:border-neutral-800 dark:bg-[#161b22] dark:text-neutral-200">
            <code>{codeBlock}</code>
          </pre>
        )}

        {/* Reactions */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          {items.map((item) => (
            <motion.button
              key={item.emoji}
              type="button"
              onClick={() => toggle(item.emoji)}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              aria-pressed={Boolean(item.reacted)}
              aria-label={`React with ${item.label}, ${item.count}`}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                item.reacted
                  ? "border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-500/60 dark:bg-sky-500/15 dark:text-sky-300"
                  : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-transparent dark:text-neutral-300 dark:hover:bg-neutral-800"
              )}
            >
              <span aria-hidden="true">{item.emoji}</span>
              <span className="text-[11px] font-medium tabular-nums">
                {item.count}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </article>
  );
}

export default GitHubCommentCard;
