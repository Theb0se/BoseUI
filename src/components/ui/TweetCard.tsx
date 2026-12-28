"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  Bookmark,
  Check,
  Heart,
  MessageCircle,
  Repeat2,
  Share,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface TweetCardProps {
  name?: string;
  handle?: string;
  initials?: string;
  avatarBg?: string;
  verified?: boolean;
  timestamp?: string;
  content?: string;
  likes?: number;
  reposts?: number;
  replies?: number;
  url?: string;
  quotedTweet?: {
    name: string;
    handle: string;
    content: string;
  };
  className?: string;
}

export function TweetCard({
  name = "Rishabh Bose",
  handle = "RishabhBose31",
  initials = "RB",
  avatarBg = "bg-neutral-900 dark:bg-neutral-100 dark:text-neutral-950",
  verified = true,
  timestamp = "2h",
  content = "Shipped 6 new social embed cards for BoseUI today.\n\nNo heavy iframes, no layout shift, full dark mode, and every interaction respects prefers-reduced-motion.",
  likes = 184,
  reposts = 27,
  replies = 19,
  url = "https://boseui.site",
  quotedTweet,
  className,
}: TweetCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [liked, setLiked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);

  const likeCount = liked ? likes + 1 : likes;
  const repostCount = reposted ? reposts + 1 : reposts;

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
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
            avatarBg
          )}
          aria-hidden="true"
        >
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1">
              <span className="truncate text-sm font-semibold text-neutral-950 dark:text-white">
                {name}
              </span>
              {verified && (
                <BadgeCheck
                  className="h-4 w-4 shrink-0 text-sky-500"
                  aria-label="Verified account"
                />
              )}
              <span className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                @{handle}
              </span>
              <span className="text-xs text-neutral-400" aria-hidden="true">
                ·
              </span>
              <time className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                {timestamp}
              </time>
            </div>
            <span
              className="shrink-0 text-sm font-semibold leading-none text-neutral-900 dark:text-neutral-200"
              aria-hidden="true"
            >
              𝕏
            </span>
          </div>

          <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-neutral-800 dark:text-neutral-200">
            {content}
          </p>

          {quotedTweet && (
            <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/50">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-neutral-950 dark:text-white">
                  {quotedTweet.name}
                </span>
                <span className="text-neutral-500 dark:text-neutral-400">
                  @{quotedTweet.handle}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                {quotedTweet.content}
              </p>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <button
              type="button"
              aria-label={`${replies} replies`}
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-sky-50 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:hover:bg-sky-500/10 dark:hover:text-sky-400"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{replies}</span>
            </button>

            <motion.button
              type="button"
              onClick={() => setReposted((v) => !v)}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              aria-pressed={reposted}
              aria-label={reposted ? "Undo repost" : "Repost"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
                reposted
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
              )}
            >
              <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="relative h-4 overflow-hidden tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={repostCount}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="inline-block leading-4"
                  >
                    {repostCount}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setLiked((v) => !v)}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
              aria-pressed={liked}
              aria-label={liked ? "Unlike post" : "Like post"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
                liked
                  ? "text-rose-600 dark:text-rose-400"
                  : "hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              )}
            >
              <motion.span
                key={liked ? "liked" : "unliked"}
                initial={shouldReduceMotion ? false : { scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 520, damping: 18 }}
                className="inline-flex"
              >
                <Heart
                  className={cn("h-3.5 w-3.5", liked && "fill-current")}
                  aria-hidden="true"
                />
              </motion.span>
              <span className="relative h-4 overflow-hidden tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={likeCount}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="inline-block leading-4"
                  >
                    {likeCount}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setBookmarked((v) => !v)}
                aria-pressed={bookmarked}
                aria-label={bookmarked ? "Remove bookmark" : "Bookmark post"}
                className={cn(
                  "inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                  bookmarked
                    ? "text-sky-600 dark:text-sky-400"
                    : "hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10 dark:hover:text-sky-400"
                )}
              >
                <Bookmark
                  className={cn("h-3.5 w-3.5", bookmarked && "fill-current")}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label={copied ? "Link copied" : "Copy post link"}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Share className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default TweetCard;
