"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Coffee } from "lucide-react";
import { NotchNotification } from "@/components/ui/NotchNotification";
import { SITE_CONFIG } from "@/config/site";

const SESSION_DISMISS_KEY = "boseui-coffee-dismissed";

interface SupportMessage {
  title: string;
  description: string;
  meta: string;
}

const SUPPORT_MESSAGES: SupportMessage[] = [
  {
    title: "Enjoying BoseUI?",
    description:
      "Every component is free and MIT-licensed. If it saved you time, you can support future updates.",
    meta: "open source",
  },
  {
    title: "Buy me a coffee",
    description:
      "BoseUI is built and maintained independently. A coffee helps keep it free and updated.",
    meta: "support",
  },
];

export interface BuyMeAChaiPopupProps {
  /** Delay in ms before showing once per session. Default: 90000 (90s) */
  initialDelayMs?: number;
  /** Keep collapsed as a compact pill by default. Default: false */
  defaultExpanded?: boolean;
}

export function BuyMeAChaiPopup({
  initialDelayMs = 90000,
  defaultExpanded = false,
}: BuyMeAChaiPopupProps) {
  const [open, setOpen] = useState(false);
  const [message] = useState<SupportMessage>(SUPPORT_MESSAGES[0]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_DISMISS_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore storage errors in restricted environments
    }

    timerRef.current = setTimeout(() => {
      setOpen(true);
    }, Math.max(0, initialDelayMs));

    return clearTimer;
  }, [initialDelayMs, clearTimer]);

  const handleDismiss = useCallback(() => {
    clearTimer();
    setOpen(false);
    try {
      window.sessionStorage.setItem(SESSION_DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [clearTimer]);

  if (!open) {
    return null;
  }

  return (
    <NotchNotification
      open={open}
      onDismiss={handleDismiss}
      title={message.title}
      description={message.description}
      meta={message.meta}
      icon={<Coffee className="h-4 w-4 text-neutral-600 dark:text-neutral-300" />}
      duration={0}
      defaultExpanded={defaultExpanded}
      position="top-center"
      variant="default"
    >
      <div className="flex items-center gap-2">
        <a
          href={SITE_CONFIG.author.buyMeAChai}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleDismiss}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <Coffee className="h-3.5 w-3.5" />
          <span>Buy me a coffee</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex items-center justify-center rounded-full border border-neutral-900/12 bg-neutral-900/[0.04] px-3 py-2 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-900/[0.1] hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/25 dark:border-white/12 dark:bg-white/[0.06] dark:text-white/70 dark:hover:bg-white/[0.12] dark:hover:text-white dark:focus-visible:ring-white/35"
        >
          Dismiss
        </button>
      </div>
    </NotchNotification>
  );
}

export default BuyMeAChaiPopup;
