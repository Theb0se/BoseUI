"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BookMarked, GitFork, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RepoLanguage {
  name: string;
  percent: number;
  color: string;
}

export interface GitHubRepoCardProps {
  owner?: string;
  name?: string;
  description?: string;
  stars?: number;
  forks?: number;
  languages?: RepoLanguage[];
  initialStarred?: boolean;
  onStarChange?: (starred: boolean) => void;
  className?: string;
}

const DEFAULT_LANGUAGES: RepoLanguage[] = [
  { name: "TypeScript", percent: 78, color: "#3178c6" },
  { name: "CSS", percent: 14, color: "#663399" },
  { name: "JavaScript", percent: 8, color: "#eab308" },
];

export function GitHubRepoCard({
  owner = "boseui",
  name = "boseui",
  description = "Motion-first React components built with TypeScript, Tailwind CSS, and Framer Motion.",
  stars = 1284,
  forks = 94,
  languages = DEFAULT_LANGUAGES,
  initialStarred = false,
  onStarChange,
  className,
}: GitHubRepoCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [starred, setStarred] = useState(initialStarred);
  const displayStars = starred && !initialStarred ? stars + 1 : !starred && initialStarred ? stars - 1 : stars;

  const toggleStar = () => {
    const next = !starred;
    setStarred(next);
    onStarChange?.(next);
  };

  return (
    <article
      className={cn(
        "flex w-full max-w-md flex-col rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <BookMarked className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" aria-hidden="true" />
          <h3 className="truncate text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
            <span className="font-normal text-neutral-500 dark:text-neutral-400">
              {owner}/
            </span>
            {name}
          </h3>
        </div>

        <motion.button
          type="button"
          onClick={toggleStar}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          aria-pressed={starred}
          className={cn(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white",
            starred
              ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
              : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          )}
        >
          <motion.span
            key={starred ? "on" : "off"}
            initial={shouldReduceMotion ? false : { scale: 0.6, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className="inline-flex"
          >
            <Star
              className={cn("h-3.5 w-3.5", starred && "fill-amber-400 text-amber-500")}
              aria-hidden="true"
            />
          </motion.span>
          <span>{starred ? "Starred" : "Star"}</span>
        </motion.button>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
        {description}
      </p>

      {/* Language bar */}
      <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
        {languages.map((lang) => (
          <motion.div
            key={lang.name}
            initial={shouldReduceMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: `${lang.percent}%`,
              backgroundColor: lang.color,
              transformOrigin: "left center",
            }}
            className="h-full shrink-0 border-l border-white/60 first:border-l-0 dark:border-[#0d0d0f]"
            title={`${lang.name} ${lang.percent}%`}
          />
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="flex flex-wrap items-center gap-3">
          {languages.map((lang) => (
            <span key={lang.name} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: lang.color }}
                aria-hidden="true"
              />
              <span>{lang.name}</span>
              <span className="tabular-nums text-neutral-400 dark:text-neutral-500">
                {lang.percent}%
              </span>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            {displayStars.toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1">
            <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
            {forks.toLocaleString()}
          </span>
        </div>
      </div>
    </article>
  );
}

export default GitHubRepoCard;
