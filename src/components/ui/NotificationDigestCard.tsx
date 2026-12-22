"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bell, CheckCheck, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DigestNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread?: boolean;
}

export interface NotificationDigestCardProps {
  title?: string;
  items?: DigestNotification[];
  className?: string;
}

const DEFAULT_ITEMS: DigestNotification[] = [
  {
    id: "n1",
    title: "PR #142 approved",
    detail: "Elena approved your changes to AddToCartButton",
    time: "4m ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Preview deploy ready",
    detail: "feat/cards-batch-2 built cleanly in 38s",
    time: "19m ago",
    unread: true,
  },
  {
    id: "n3",
    title: "Weekly digest",
    detail: "18 issues closed across 3 repositories",
    time: "2h ago",
    unread: false,
  },
];

export function NotificationDigestCard({
  title = "Notifications",
  items = DEFAULT_ITEMS,
  className,
}: NotificationDigestCardProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [list, setList] = useState<DigestNotification[]>(items);

  const unreadCount = list.filter((item) => item.unread).length;

  const markAllRead = () => {
    setList((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const dismiss = (id: string) => {
    setList((prev) => prev.filter((item) => item.id !== id));
  };

  const reset = () => {
    setList(items);
  };

  return (
    <article
      className={cn(
        "w-full max-w-md rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0f]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-3.5 dark:border-neutral-800/80">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-neutral-600 dark:text-neutral-300" aria-hidden="true" />
          <h3 className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
            {title}
          </h3>
          {unreadCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-950 px-1.5 text-[10px] font-semibold tabular-nums text-white dark:bg-white dark:text-neutral-950">
              {unreadCount}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={list.length === 0 ? reset : markAllRead}
          disabled={list.length > 0 && unreadCount === 0}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
        >
          {list.length === 0 ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore
            </>
          ) : (
            <>
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Mark all read
            </>
          )}
        </button>
      </div>

      <div className="p-2">
        <AnimatePresence initial={false} mode="popLayout">
          {list.length === 0 ? (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-8 text-center text-xs text-neutral-500 dark:text-neutral-400"
            >
              You&apos;re all caught up.
            </motion.p>
          ) : (
            list.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{
                  opacity: item.unread ? 1 : 0.68,
                  y: 0,
                  transition: {
                    delay: shouldReduceMotion ? 0 : idx * 0.03,
                    duration: 0.2,
                  },
                }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0, scale: 0.96, overflow: "hidden" }
                }
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="group flex items-start justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900/70"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full transition-colors",
                      item.unread
                        ? "bg-rose-500"
                        : "bg-neutral-200 dark:bg-neutral-700"
                    )}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-neutral-950 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                      {item.detail}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                    {item.time}
                  </span>
                  <button
                    type="button"
                    onClick={() => dismiss(item.id)}
                    aria-label={`Dismiss ${item.title}`}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-neutral-400 opacity-100 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}

export default NotificationDigestCard;
