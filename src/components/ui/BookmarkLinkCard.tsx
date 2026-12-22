"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, ExternalLink, Globe, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BookmarkLinkCardProps {
  title?: string;
  description?: string;
  url?: string;
  savedAt?: string;
  tag?: string;
  onRemove?: () => void;
  className?: string;
}

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function BookmarkLinkCard({
  title = "Designing Fluid Interfaces",
  description = "Notes on spring physics, continuous gestures, and keeping UI transitions grounded in real physical momentum.",
  url = "https://boseui.site/docs/motion",
  savedAt = "Saved 2d ago",
  tag = "Motion",
  onRemove,
  className,
}: BookmarkLinkCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);
  const [removed, setRemoved] = useState(false);
  const domain = getHostname(url);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleRemove = () => {
    setRemoved(true);
    window.setTimeout(() => onRemove?.(), 220);
  };

  return (
    <AnimatePresence>
      {!removed && (
        <motion.article
          layout
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "group relative w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:hover:border-neutral-700",
            className
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="truncate font-medium">{domain}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{savedAt}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? "Link copied" : "Copy link"}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open link in new tab"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={handleRemove}
                aria-label="Remove bookmark"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block focus-visible:outline-none"
          >
            <h3 className="truncate text-sm font-semibold tracking-tight text-neutral-950 transition-colors group-hover:text-neutral-700 dark:text-white dark:group-hover:text-neutral-200">
              {title}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              {description}
            </p>
          </a>

          <div className="mt-3 flex items-center justify-between gap-2">
            {tag && (
              <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
                {tag}
              </span>
            )}
            <AnimatePresence>
              {copied && (
                <motion.span
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
                >
                  Copied
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.article>
      )}
    </AnimatePresence>
  );
}

export default BookmarkLinkCard;
