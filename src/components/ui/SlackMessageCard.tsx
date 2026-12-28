"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Hash, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlackReaction {
  emoji: string;
  count: number;
  reacted?: boolean;
}

export interface SlackMessageCardProps {
  channel?: string;
  author?: string;
  initials?: string;
  avatarBg?: string;
  timestamp?: string;
  message?: string;
  codeSnippet?: string;
  threadReplies?: number;
  reactions?: SlackReaction[];
  className?: string;
}

const DEFAULT_REACTIONS: SlackReaction[] = [
  { emoji: "🚀", count: 6, reacted: false },
  { emoji: "🙌", count: 4, reacted: true },
  { emoji: "👀", count: 2, reacted: false },
];

export function SlackMessageCard({
  channel = "design-eng",
  author = "Marcus Chen",
  initials = "MC",
  avatarBg = "bg-emerald-600",
  timestamp = "10:42 AM",
  message = "Pushed the updated button components to main. Run this to pull the latest copy button into your branch:",
  codeSnippet = "npx shadcn@latest add https://boseui.site/r/tweet-card.json",
  threadReplies = 5,
  reactions = DEFAULT_REACTIONS,
  className,
}: SlackMessageCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [items, setItems] = useState<SlackReaction[]>(reactions);

  const toggleReaction = (emoji: string) => {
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
        "w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#1a1d21]",
        className
      )}
    >
      {/* Channel header */}
      <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50/70 px-4 py-2 text-xs text-neutral-600 dark:border-white/10 dark:bg-[#14171a] dark:text-neutral-400">
        <span className="inline-flex items-center gap-1 font-semibold text-neutral-800 dark:text-neutral-200">
          <Hash className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
          {channel}
        </span>
        <span className="text-[11px]">Slack</span>
      </div>

      <div className="flex items-start gap-3 p-4">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white",
            avatarBg
          )}
          aria-hidden="true"
        >
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-neutral-950 dark:text-white">
              {author}
            </span>
            <time className="text-[11px] text-neutral-400 dark:text-neutral-500">
              {timestamp}
            </time>
          </div>

          <p className="mt-1 text-[13.5px] leading-relaxed text-neutral-800 dark:text-neutral-200">
            {message}
          </p>

          {codeSnippet && (
            <code className="mt-2 block overflow-x-auto rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 font-mono text-[11px] text-rose-700 dark:border-white/10 dark:bg-[#222529] dark:text-amber-300">
              {codeSnippet}
            </code>
          )}

          {/* Reactions */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {items.map((item) => (
              <motion.button
                key={item.emoji}
                type="button"
                onClick={() => toggleReaction(item.emoji)}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                aria-pressed={Boolean(item.reacted)}
                aria-label={`React with ${item.emoji}, ${item.count}`}
                className={cn(
                  "inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                  item.reacted
                    ? "border-sky-400/60 bg-sky-50 text-sky-700 dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-200"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10"
                )}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span className="text-[11px] font-medium tabular-nums">
                  {item.count}
                </span>
              </motion.button>
            ))}
          </div>

          {threadReplies > 0 && (
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400">
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{threadReplies} replies</span>
              <span className="font-normal text-neutral-400 dark:text-neutral-500">
                Last reply 4m ago
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default SlackMessageCard;
