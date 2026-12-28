"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowBigDown, ArrowBigUp, Check, MessageSquare, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RedditPostCardProps {
  subreddit?: string;
  author?: string;
  timestamp?: string;
  flair?: string;
  title?: string;
  body?: string;
  score?: number;
  comments?: number;
  url?: string;
  className?: string;
}

export function RedditPostCard({
  subreddit = "reactjs",
  author = "u/theb0se",
  timestamp = "5h ago",
  flair = "Showcase",
  title = "Built a set of zero-iframe social & chat cards with Framer Motion and Tailwind",
  body = "Wanted Tweet, LinkedIn, Slack, Discord, Reddit, and GitHub comment embeds that render immediately with dark mode and reduced-motion support instead of loading heavy third-party scripts.",
  score = 418,
  comments = 63,
  url = "https://boseui.site",
  className,
}: RedditPostCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [vote, setVote] = useState<-1 | 0 | 1>(0);
  const [copied, setCopied] = useState(false);

  const displayScore = score + vote;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be unavailable
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <article
      className={cn(
        "w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700",
        className
      )}
    >
      <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
        <span
          className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF4500] text-[10px] font-bold text-white"
          aria-hidden="true"
        >
          r/
        </span>
        <span className="font-semibold text-neutral-900 dark:text-white">
          r/{subreddit}
        </span>
        <span aria-hidden="true">·</span>
        <span>Posted by {author}</span>
        <span aria-hidden="true">·</span>
        <time>{timestamp}</time>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {flair && (
          <span className="rounded-full bg-orange-500/12 px-2 py-0.5 text-[10px] font-semibold text-orange-700 dark:bg-orange-400/15 dark:text-orange-300">
            {flair}
          </span>
        )}
      </div>

      <h3 className="mt-1.5 text-[15px] font-semibold leading-snug tracking-tight text-neutral-950 dark:text-white">
        {title}
      </h3>
      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
        {body}
      </p>

      <div className="mt-3.5 flex items-center gap-2">
        {/* Vote pill */}
        <div className="inline-flex h-8 items-center rounded-full bg-neutral-100 px-1 dark:bg-neutral-900">
          <motion.button
            type="button"
            onClick={() => setVote((v) => (v === 1 ? 0 : 1))}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
            aria-pressed={vote === 1}
            aria-label="Upvote post"
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4500]",
              vote === 1
                ? "text-[#FF4500]"
                : "text-neutral-500 hover:bg-neutral-200/80 hover:text-[#FF4500] dark:text-neutral-400 dark:hover:bg-neutral-800"
            )}
          >
            <ArrowBigUp className={cn("h-4 w-4", vote === 1 && "fill-current")} />
          </motion.button>

          <span className="relative h-4 min-w-[2.25rem] overflow-hidden text-center text-xs font-semibold tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={displayScore}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: vote === -1 ? -6 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: vote === -1 ? 6 : -6 }}
                transition={{ duration: 0.14 }}
                className={cn(
                  "inline-block leading-4",
                  vote === 1 && "text-[#FF4500]",
                  vote === -1 && "text-indigo-500 dark:text-indigo-400",
                  vote === 0 && "text-neutral-800 dark:text-neutral-200"
                )}
              >
                {displayScore}
              </motion.span>
            </AnimatePresence>
          </span>

          <motion.button
            type="button"
            onClick={() => setVote((v) => (v === -1 ? 0 : -1))}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
            aria-pressed={vote === -1}
            aria-label="Downvote post"
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
              vote === -1
                ? "text-indigo-500 dark:text-indigo-400"
                : "text-neutral-500 hover:bg-neutral-200/80 hover:text-indigo-500 dark:text-neutral-400 dark:hover:bg-neutral-800"
            )}
          >
            <ArrowBigDown className={cn("h-4 w-4", vote === -1 && "fill-current")} />
          </motion.button>
        </div>

        <button
          type="button"
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-neutral-100 px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:focus-visible:ring-white"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">{comments}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-neutral-100 px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:focus-visible:ring-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export default RedditPostCard;
