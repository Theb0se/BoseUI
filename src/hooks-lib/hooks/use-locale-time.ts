"use client";

import { useEffect, useMemo, useState } from "react";

export interface UseLocaleTimeOptions {
  /** IANA time zone (e.g. "America/New_York", "Asia/Tokyo"). Defaults to the browser's resolved time zone. */
  timeZone?: string;
  /** BCP 47 locale tag (e.g. "en-US", "de-DE"). Defaults to `navigator.language`. */
  locale?: string;
  /** Whether to use 12-hour time (true) or 24-hour time (false). Defaults to locale preference. */
  hour12?: boolean;
  /** Include seconds in the formatted time string (default: true). */
  includeSeconds?: boolean;
  /** Update interval in milliseconds (default: 1000). */
  intervalMs?: number;
}

export interface UseLocaleTimeReturn {
  /** Current Date instance, or null prior to client mount (hydration-safe). */
  date: Date | null;
  /** Formatted time string for the resolved locale and time zone. */
  formatted: string;
  /** Formatted calendar date string for the resolved locale and time zone. */
  dateFormatted: string;
  /** Resolved IANA time zone identifier. */
  timeZone: string;
  /** Resolved BCP 47 locale tag. */
  locale: string;
  /** True once hydrated on the client. */
  isReady: boolean;
}

/**
 * Automatically returns a live-updating formatted time and date based on the
 * given (or browser-detected) IANA time zone and locale using `Intl.DateTimeFormat`.
 */
export function useLocaleTime(
  options: UseLocaleTimeOptions = {}
): UseLocaleTimeReturn {
  const {
    timeZone: customTimeZone,
    locale: customLocale,
    hour12,
    includeSeconds = true,
    intervalMs = 1000,
  } = options;

  const [now, setNow] = useState<Date | null>(null);
  const [resolvedZone, setResolvedZone] = useState<string>(
    customTimeZone ?? "UTC"
  );
  const [resolvedLocale, setResolvedLocale] = useState<string>(
    customLocale ?? "en-US"
  );

  useEffect(() => {
    const browserZone =
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
        : "UTC";
    const browserLocale =
      typeof navigator !== "undefined" && navigator.language
        ? navigator.language
        : "en-US";

    setResolvedZone(customTimeZone || browserZone);
    setResolvedLocale(customLocale || browserLocale);
    setNow(new Date());

    const timer = setInterval(() => {
      setNow(new Date());
    }, Math.max(250, intervalMs));

    return () => clearInterval(timer);
  }, [customTimeZone, customLocale, intervalMs]);

  const { formatted, dateFormatted } = useMemo(() => {
    if (!now) {
      return { formatted: "", dateFormatted: "" };
    }

    try {
      const timeFormatter = new Intl.DateTimeFormat(resolvedLocale, {
        timeZone: resolvedZone,
        hour: "2-digit",
        minute: "2-digit",
        ...(includeSeconds ? { second: "2-digit" } : {}),
        ...(hour12 !== undefined ? { hour12 } : {}),
      });

      const dateFormatter = new Intl.DateTimeFormat(resolvedLocale, {
        timeZone: resolvedZone,
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      return {
        formatted: timeFormatter.format(now),
        dateFormatted: dateFormatter.format(now),
      };
    } catch {
      return {
        formatted: now.toLocaleTimeString(),
        dateFormatted: now.toLocaleDateString(),
      };
    }
  }, [now, resolvedLocale, resolvedZone, includeSeconds, hour12]);

  return {
    date: now,
    formatted,
    dateFormatted,
    timeZone: resolvedZone,
    locale: resolvedLocale,
    isReady: now !== null,
  };
}
