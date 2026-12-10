"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseBroadcastChannelReturn<T> {
  /** Latest payload received from another tab on the same channel. */
  lastMessage: T | null;
  /** True when the browser supports BroadcastChannel. */
  isSupported: boolean;
  /** Broadcasts a message to all other open tabs/windows on this channel. */
  postMessage: (data: T) => void;
}

/**
 * Syncs messages and state across same-origin browser tabs using the native
 * BroadcastChannel API with SSR-safe fallbacks.
 */
export function useBroadcastChannel<T = unknown>(
  channelName: string
): UseBroadcastChannelReturn<T> {
  const [lastMessage, setLastMessage] = useState<T | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    const channel = new BroadcastChannel(channelName);
    channelRef.current = channel;

    const handleMessage = (event: MessageEvent<T>) => {
      setLastMessage(event.data);
    };

    channel.addEventListener("message", handleMessage);
    return () => {
      channel.removeEventListener("message", handleMessage);
      channel.close();
      channelRef.current = null;
    };
  }, [channelName]);

  const postMessage = useCallback((data: T) => {
    channelRef.current?.postMessage(data);
  }, []);

  return { lastMessage, isSupported, postMessage };
}
