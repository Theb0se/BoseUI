"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Bot } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DiscordReaction {
  emoji: string;
  count: number;
  reacted?: boolean;
}

export interface DiscordMessageCardProps {
  author?: string;
  roleColor?: string;
  isBot?: boolean;
  initials?: string;
  avatarBg?: string;
  timestamp?: string;
  message?: string;
  embedTitle?: string;
  embedDescription?: string;
  embedColor?: string;
  embedFooter?: string;
  reactions?: DiscordReaction[];
  className?: string;
}

const DEFAULT_REACTIONS: DiscordReaction[] = [
  { emoji: "🔥", count: 12, reacted: true },
  { emoji: "💜", count: 7, reacted: false },
];

export function DiscordMessageCard({
  author = "BoseUI Bot",
  roleColor = "text-indigo-600 dark:text-indigo-300",
  isBot = true,
  initials = "B",
  avatarBg = "bg-[#5865F2]",
  timestamp = "Today at 2:14 PM",
  message = "A new component release just landed in main:",
  embedTitle = "v2.1.0 — Social & Chat Cards",
  embedDescription = "Added TweetCard, LinkedInPostCard, SlackMessageCard, DiscordMessageCard, RedditPostCard, and GitHubCommentCard.",
  embedColor = "#5865F2",
  embedFooter = "boseui.site · MIT License",
  reactions = DEFAULT_REACTIONS,
  className,
}: DiscordMessageCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [items, setItems] = useState<DiscordReaction[]>(reactions);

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
        "w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-4 dark:border-[#1e1f22] dark:bg-[#313338]",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white",
            avatarBg
          )}
          aria-hidden="true"
        >
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={cn("text-sm font-semibold", roleColor)}>
              {author}
            </span>
            {isBot && (
              <span className="inline-flex items-center gap-0.5 rounded bg-[#5865F2] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                <Bot className="h-2.5 w-2.5" aria-hidden="true" />
                App
              </span>
            )}
            <time className="text-[11px] text-neutral-400 dark:text-neutral-400">
              {timestamp}
            </time>
          </div>

          <p className="mt-1 text-[13.5px] leading-relaxed text-neutral-800 dark:text-neutral-100">
            {message}
          </p>

          {(embedTitle || embedDescription) && (
            <div
              className="mt-2.5 rounded-md border border-neutral-200 bg-neutral-50 p-3 dark:border-[#232428] dark:bg-[#2b2d31]"
              style={{ borderLeftWidth: 4, borderLeftColor: embedColor }}
            >
              {embedTitle && (
                <h3 className="text-xs font-semibold text-[#5865F2] dark:text-sky-400">
                  {embedTitle}
                </h3>
              )}
              {embedDescription && (
                <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {embedDescription}
                </p>
              )}
              {embedFooter && (
                <p className="mt-2 text-[10px] font-medium text-neutral-400 dark:text-neutral-400">
                  {embedFooter}
                </p>
              )}
            </div>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {items.map((item) => (
              <motion.button
                key={item.emoji}
                type="button"
                onClick={() => toggle(item.emoji)}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                aria-pressed={Boolean(item.reacted)}
                aria-label={`React with ${item.emoji}, ${item.count}`}
                className={cn(
                  "inline-flex h-6 items-center gap-1 rounded-md border px-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5865F2]",
                  item.reacted
                    ? "border-[#5865F2]/60 bg-[#5865F2]/12 text-[#5865F2] dark:bg-[#5865F2]/25 dark:text-indigo-200"
                    : "border-neutral-200 bg-neutral-100 text-neutral-700 hover:border-neutral-300 dark:border-transparent dark:bg-[#2b2d31] dark:text-neutral-300 dark:hover:bg-[#383a40]"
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
      </div>
    </article>
  );
}

export default DiscordMessageCard;
