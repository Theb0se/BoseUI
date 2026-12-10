"use client";

import { useEffect, useMemo, useState } from "react";

export interface UseRelativeTimeOptions {
  /** BCP 47 locale tag (e.g. "en-US", "fr-FR"). Defaults to `navigator.language`. */
  locale?: string;
  /** Formatting length ("long" | "short" | "narrow", default: "long"). */
  style?: Intl.RelativeTimeFormatStyle;
  /** Whether to allow words like "yesterday" ("auto") or always numbers ("always", default: "auto"). */
  numeric?: Intl.RelativeTimeFormatNumeric;
  /** Refresh interval in milliseconds (default: 1000 for <1m, 30000 otherwise). */
  updateIntervalMs?: number;
}

export interface UseRelativeTimeReturn {
  /** Localized relative time string (e.g. "2 minutes ago", "in 3 hours"). */
  formatted: string;
  /** Resolved BCP 47 locale tag. */
  locale: string;
  /** True once hydrated on the client. */
  isReady: boolean;
}

const DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: "second" },
  { amount: 60, unit: "minute" },
  { amount: 24, unit: "hour" },
  { amount: 7, unit: "day" },
  { amount: 4.34524, unit: "week" },
  { amount: 12, unit: "month" },
  { amount: Number.POSITIVE_INFINITY, unit: "year" },
];

function formatRelative(
  targetMs: number,
  nowMs: number,
  locale: string,
  style: Intl.RelativeTimeFormatStyle,
  numeric: Intl.RelativeTimeFormatNumeric
): string {
  let duration = (targetMs - nowMs) / 1000;

  try {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric, style });
    for (const division of DIVISIONS) {
      if (Math.abs(duration) < division.amount) {
        return rtf.format(Math.round(duration), division.unit);
      }
      duration /= division.amount;
    }
  } catch {
    const mins = Math.round((nowMs - targetMs) / 60000);
    return mins <= 0 ? "just now" : `${mins}m ago`;
  }

  return "";
}

/**
 * Formats a Date, timestamp, or ISO string into an auto-updating localized
 * relative time string (e.g. "2 minutes ago") using `Intl.RelativeTimeFormat`.
 */
export function useRelativeTime(
  target: Date | number | string,
  options: UseRelativeTimeOptions = {}
): UseRelativeTimeReturn {
  const {
    locale: customLocale,
    style = "long",
    numeric = "auto",
    updateIntervalMs,
  } = options;

  const targetMs = useMemo(() => {
    const d = target instanceof Date ? target : new Date(target);
    return Number.isNaN(d.getTime()) ? Date.now() : d.getTime();
  }, [target]);

  const [nowMs, setNowMs] = useState<number | null>(null);
  const [resolvedLocale, setResolvedLocale] = useState<string>(
    customLocale ?? "en-US"
  );

  useEffect(() => {
    const browserLocale =
      typeof navigator !== "undefined" && navigator.language
        ? navigator.language
        : "en-US";
    setResolvedLocale(customLocale || browserLocale);
    const initialNow = Date.now();
    setNowMs(initialNow);

    const diffSec = Math.abs(initialNow - targetMs) / 1000;
    const interval = updateIntervalMs ?? (diffSec < 60 ? 1000 : 30000);

    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, Math.max(500, interval));

    return () => clearInterval(timer);
  }, [targetMs, customLocale, updateIntervalMs]);

  const formatted = useMemo(() => {
    if (nowMs === null) return "";
    return formatRelative(targetMs, nowMs, resolvedLocale, style, numeric);
  }, [targetMs, nowMs, resolvedLocale, style, numeric]);

  return {
    formatted,
    locale: resolvedLocale,
    isReady: nowMs !== null,
  };
}
