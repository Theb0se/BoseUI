"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BlogArticleCardProps {
  title?: string;
  excerpt?: string;
  date?: string;
  readTime?: string;
  category?: string;
  href?: string;
  className?: string;
}

export function BlogArticleCard({
  title = "Designing spring animations that feel calm",
  excerpt = "Why damping ratio matters more than duration, and how to pick sensible defaults for everyday UI.",
  date = "Dec 2026",
  readTime = "5 min read",
  category = "Engineering",
  href = "/blog",
  className,
}: BlogArticleCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [saved, setSaved] = useState(false);

  return (
    <motion.article
      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className={cn("group flex w-full max-w-sm flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700", className)}
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <span className="font-mono">{category}</span>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? "Remove bookmark" : "Bookmark article"}
            onClick={() => setSaved((s) => !s)}
            className="rounded p-1 transition-colors hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:text-white"
          >
            <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-rose-500 text-rose-500")} />
          </button>
        </div>

        <h3 className="mt-3 text-base font-semibold leading-snug tracking-tight text-neutral-950 dark:text-white">
          <a href={href} className="inline-flex items-start gap-1 hover:underline underline-offset-4">
            <span>{title}</span>
            <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{excerpt}</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-3 font-mono text-[11px] text-neutral-500 dark:border-neutral-800/80 dark:text-neutral-400">
        <span>{date}</span>
        <span>{readTime}</span>
      </div>
    </motion.article>
  );
}

export default BlogArticleCard;
