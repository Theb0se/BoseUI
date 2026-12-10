"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseWakeLockReturn {
  /** True when the Screen Wake Lock API is supported by the browser. */
  isSupported: boolean;
  /** True while a screen wake lock is currently held. */
  isActive: boolean;
  /** Error message if the request failed or was denied. */
  error: string | null;
  /** Requests a screen wake lock. */
  request: () => Promise<boolean>;
  /** Releases the active screen wake lock. */
  release: () => Promise<void>;
}

/**
 * Prevents the device screen from dimming or locking via the Screen Wake Lock API
 * and automatically re-acquires the lock when returning to a visible tab.
 */
export function useWakeLock(): UseWakeLockReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const wantedRef = useRef(false);

  useEffect(() => {
    setIsSupported(
      typeof navigator !== "undefined" && "wakeLock" in navigator
    );
  }, []);

  const request = useCallback(async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) {
      setError("Wake Lock API is not supported in this browser.");
      return false;
    }
    try {
      wantedRef.current = true;
      const sentinel = await navigator.wakeLock.request("screen");
      sentinelRef.current = sentinel;
      setIsActive(true);
      setError(null);

      sentinel.addEventListener("release", () => {
        setIsActive(false);
        sentinelRef.current = null;
      });
      return true;
    } catch (err) {
      wantedRef.current = false;
      setIsActive(false);
      setError(err instanceof Error ? err.message : "Failed to acquire wake lock.");
      return false;
    }
  }, []);

  const release = useCallback(async () => {
    wantedRef.current = false;
    if (sentinelRef.current) {
      await sentinelRef.current.release();
      sentinelRef.current = null;
      setIsActive(false);
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      if (document.visibilityState === "visible" && wantedRef.current && !sentinelRef.current) {
        void request();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (sentinelRef.current) {
        void sentinelRef.current.release();
      }
    };
  }, [request]);

  return { isSupported, isActive, error, request, release };
}
