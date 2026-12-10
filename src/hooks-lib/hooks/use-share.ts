"use client";

import { useCallback, useEffect, useState } from "react";

export interface UseSharePayload {
  title?: string;
  text?: string;
  url?: string;
}

export interface UseShareReturn {
  /** True when the native Web Share API is available. */
  isSupported: boolean;
  /** Result of the latest share attempt ("shared" | "copied" | "error" | null). */
  status: "shared" | "copied" | "error" | null;
  /** Triggers native share or falls back to copying the URL/text to clipboard. */
  share: (payload: UseSharePayload) => Promise<boolean>;
}

/**
 * Triggers the native Web Share sheet when supported, automatically falling back
 * to copying the share URL or text to the clipboard on desktop browsers.
 */
export function useShare(): UseShareReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [status, setStatus] = useState<"shared" | "copied" | "error" | null>(
    null
  );

  useEffect(() => {
    setIsSupported(typeof navigator !== "undefined" && "share" in navigator);
  }, []);

  const share = useCallback(async (payload: UseSharePayload) => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        setStatus("shared");
        return true;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return false;
        }
      }
    }

    const fallback = payload.url ?? payload.text ?? payload.title ?? "";
    if (
      fallback &&
      typeof navigator !== "undefined" &&
      navigator.clipboard?.writeText
    ) {
      try {
        await navigator.clipboard.writeText(fallback);
        setStatus("copied");
        return true;
      } catch {
        setStatus("error");
        return false;
      }
    }

    setStatus("error");
    return false;
  }, []);

  return { isSupported, status, share };
}
