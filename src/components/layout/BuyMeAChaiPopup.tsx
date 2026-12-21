"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Coffee } from "lucide-react";
import { NotchNotification } from "@/components/ui/NotchNotification";
import { SITE_CONFIG } from "@/config/site";

interface SupportMessage {
  title: string;
  description: string;
  meta: string;
}

const SUPPORT_MESSAGES: SupportMessage[] = [
  {
    title: "Enjoying BoseUI?",
    description:
      "Every component is free and MIT-licensed. If it saved you time, fuel the next drop with a coffee.",
    meta: "open source",
  },
  {
    title: "Buy me a coffee",
    description:
      "Building smooth React primitives late at night takes caffeine. Support independent open source.",
    meta: "support",
  },
  {
    title: "Shipped faster today?",
    description:
      "Help keep BoseUI free, fast, and actively maintained with a quick coffee or chai.",
    meta: "thank you",
  },
];

export interface BuyMeAChaiPopupProps {
  /** Short delay in ms before showing on initial page load. Default: 1500 */
  initialDelayMs?: number;
  /** Minimum random repeat delay in ms after dismissal. Default: 35000 */
  minDelayMs?: number;
  /** Maximum random repeat delay in ms after dismissal. Default: 90000 */
  maxDelayMs?: number;
}

function pickRandomMessage(previousTitle?: string): SupportMessage {
  const pool = previousTitle
    ? SUPPORT_MESSAGES.filter((m) => m.title !== previousTitle)
    : SUPPORT_MESSAGES;
  const list = pool.length > 0 ? pool : SUPPORT_MESSAGES;
  return list[Math.floor(Math.random() * list.length)] ?? SUPPORT_MESSAGES[0];
}

/**
 * Surfaces a top-notch "Buy me a coffee" support prompt on initial load,
 * then re-surfaces it randomly after a configurable interval following dismissal.
 */
export function BuyMeAChaiPopup({
  initialDelayMs = 1500,
  minDelayMs = 35000,
  maxDelayMs = 90000,
}: BuyMeAChaiPopupProps) {
  const [open, setOpen] = useState(false);
  const [showCount, setShowCount] = useState(0);
  const [message, setMessage] = useState<SupportMessage>(SUPPORT_MESSAGES[0]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTitleRef = useRef<string | undefined>(undefined);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleNext = useCallback(
    (delayMs: number) => {
      clearTimer();
      timerRef.current = setTimeout(() => {
        const chosen = pickRandomMessage(lastTitleRef.current);
        lastTitleRef.current = chosen.title;
        setMessage(chosen);
        setShowCount((prev) => prev + 1);
        setOpen(true);
      }, Math.max(0, delayMs));
    },
    [clearTimer]
  );

  // Show shortly after first load
  useEffect(() => {
    scheduleNext(initialDelayMs);
    return clearTimer;
  }, [initialDelayMs, scheduleNext, clearTimer]);

  const handleDismiss = useCallback(() => {
    setOpen(false);
    const safeMin = Math.max(0, minDelayMs);
    const safeMax = Math.max(safeMin, maxDelayMs);
    const nextDelay = safeMin + Math.random() * (safeMax - safeMin);
    scheduleNext(nextDelay);
  }, [minDelayMs, maxDelayMs, scheduleNext]);

  if (!open) {
    return null;
  }

  return (
    <NotchNotification
      key={`chai-popup-${showCount}`}
      open={open}
      onDismiss={handleDismiss}
      title={message.title}
      description={message.description}
      meta={message.meta}
      icon={<Coffee className="h-4 w-4 text-amber-500 dark:text-amber-400" />}
      duration={0}
      defaultExpanded
      position="top-center"
      variant="warning"
    >
      <div className="flex items-center gap-2">
        <a
          href={SITE_CONFIG.author.buyMeAChai}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleDismiss}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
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
          Later
        </button>
      </div>
    </NotchNotification>
  );
}

export default BuyMeAChaiPopup;
