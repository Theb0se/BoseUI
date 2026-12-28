"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  MessageSquare,
  Repeat2,
  Send,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface LinkedInPostCardProps {
  name?: string;
  headline?: string;
  initials?: string;
  avatarBg?: string;
  connection?: string;
  timestamp?: string;
  content?: string;
  moreContent?: string;
  likes?: number;
  comments?: number;
  reposts?: number;
  className?: string;
}

export function LinkedInPostCard({
  name = "Ananya Rao",
  headline = "Staff Frontend Engineer · Design Systems & React",
  initials = "AR",
  avatarBg = "bg-blue-700",
  connection = "1st",
  timestamp = "4h",
  content = "Most UI libraries bury you in wrapper components you can't edit.\n\nWe switched to copy-paste React components with clean Tailwind tokens and cut our design-system PR turnaround in half.",
  moreContent = "\n\nThe biggest win wasn't animation speed — it was ownership. Designers and engineers tweak the exact file in our repo instead of waiting for an upstream release.",
  likes = 312,
  comments = 28,
  reposts = 14,
  className,
}: LinkedInPostCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [sent, setSent] = useState(false);

  const likeCount = liked ? likes + 1 : likes;
  const repostCount = reposted ? reposts + 1 : reposts;

  const handleSend = () => {
    setSent(true);
    window.setTimeout(() => setSent(false), 1400);
  };

  return (
    <article
      className={cn(
        "w-full max-w-md rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 p-4 pb-2">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
              avatarBg
            )}
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-sm font-semibold text-neutral-950 dark:text-white">
                {name}
              </h3>
              <span className="shrink-0 text-xs text-neutral-400">
                · {connection}
              </span>
            </div>
            <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
              {headline}
            </p>
            <p className="mt-0.5 text-[11px] text-neutral-400 dark:text-neutral-500">
              {timestamp} · Edited
            </p>
          </div>
        </div>

        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#0A66C2] text-[10px] font-bold text-white"
          aria-hidden="true"
        >
          in
        </span>
      </div>

      {/* Body with expandable see more */}
      <div className="px-4 py-2 text-[13.5px] leading-relaxed text-neutral-800 dark:text-neutral-200">
        <p className="whitespace-pre-line">{content}</p>
        <AnimatePresence initial={false}>
          {expanded && moreContent && (
            <motion.p
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden whitespace-pre-line"
            >
              {moreContent}
            </motion.p>
          )}
        </AnimatePresence>
        {moreContent && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 text-xs font-medium text-neutral-500 transition-colors hover:text-[#0A66C2] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2] dark:text-neutral-400 dark:hover:text-sky-400"
          >
            {expanded ? "show less" : "…see more"}
          </button>
        )}
      </div>

      {/* Engagement summary */}
      <div className="mx-4 flex items-center justify-between border-b border-neutral-100 py-2 text-[11px] text-neutral-500 dark:border-neutral-800/80 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex -space-x-1" aria-hidden="true">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0A66C2] text-[8px] text-white ring-1 ring-white dark:ring-[#0d0d0f]">
              👍
            </span>
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[8px] text-white ring-1 ring-white dark:ring-[#0d0d0f]">
              ❤️
            </span>
          </span>
          <span className="tabular-nums">{likeCount}</span>
        </span>
        <span className="tabular-nums">
          {comments} comments · {repostCount} reposts
        </span>
      </div>

      {/* Action bar */}
      <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
        <motion.button
          type="button"
          onClick={() => setLiked((v) => !v)}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
          aria-pressed={liked}
          className={cn(
            "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]",
            liked
              ? "text-[#0A66C2] dark:text-sky-400"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800/70"
          )}
        >
          <ThumbsUp
            className={cn("h-3.5 w-3.5", liked && "fill-current")}
            aria-hidden="true"
          />
          <span>Like</span>
        </motion.button>

        <button
          type="button"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2] dark:text-neutral-400 dark:hover:bg-neutral-800/70"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={() => setReposted((v) => !v)}
          aria-pressed={reposted}
          className={cn(
            "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]",
            reposted
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800/70"
          )}
        >
          <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Repost</span>
        </button>

        <button
          type="button"
          onClick={handleSend}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2] dark:text-neutral-400 dark:hover:bg-neutral-800/70"
        >
          {sent ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              <span className="text-emerald-600 dark:text-emerald-400">Sent</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export default LinkedInPostCard;
