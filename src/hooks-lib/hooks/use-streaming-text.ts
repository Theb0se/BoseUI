"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseStreamingTextOptions {
  /** Target text to reveal progressively. */
  text: string;
  /** Milliseconds between character/token steps (default: 18ms). */
  intervalMs?: number;
  /** Characters revealed per tick (default: 2). */
  stepSize?: number;
  /** Automatically start streaming when `text` changes (default: true). */
  autoStart?: boolean;
}

export interface UseStreamingTextReturn {
  /** Currently revealed substring. */
  displayed: string;
  /** True while characters remain to be revealed. */
  isStreaming: boolean;
  /** Immediately reveals the full target text. */
  flush: () => void;
  /** Resets and replays the stream from the beginning. */
  replay: () => void;
}

/**
 * Progressively reveals streaming AI or dynamic text at a steady cadence,
 * automatically flushing immediately when `prefers-reduced-motion` is enabled.
 */
export function useStreamingText({
  text,
  intervalMs = 18,
  stepSize = 2,
  autoStart = true,
}: UseStreamingTextOptions): UseStreamingTextReturn {
  const [cursor, setCursor] = useState<number>(autoStart ? 0 : text.length);
  const [runKey, setRunKey] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!autoStart || reduced || text.length === 0) {
      setCursor(text.length);
      return;
    }

    setCursor(0);
    const step = Math.max(1, Math.round(stepSize));
    timerRef.current = setInterval(() => {
      setCursor((prev) => {
        const next = Math.min(text.length, prev + step);
        if (next >= text.length && timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return next;
      });
    }, Math.max(8, intervalMs));

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [text, intervalMs, stepSize, autoStart, runKey]);

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCursor(text.length);
  }, [text.length]);

  const replay = useCallback(() => {
    setRunKey((k) => k + 1);
  }, []);

  return {
    displayed: text.slice(0, cursor),
    isStreaming: cursor < text.length,
    flush,
    replay,
  };
}
