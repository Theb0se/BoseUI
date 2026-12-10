"use client";

import React, { useState } from "react";
import { useBroadcastChannel } from "../hooks/use-broadcast-channel";

export function UseBroadcastChannelDemo() {
  const [text, setText] = useState("Hello across tabs");
  const { lastMessage, isSupported, postMessage } = useBroadcastChannel<string>(
    "boseui-demo-channel"
  );

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Broadcast message"
          className="h-9 flex-1 rounded-xl border border-neutral-200 bg-white px-3 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
        />
        <button
          type="button"
          onClick={() => postMessage(text)}
          disabled={!isSupported}
          className="rounded-xl bg-neutral-950 px-3.5 text-xs font-medium text-white disabled:opacity-40 dark:bg-white dark:text-black"
        >
          Broadcast
        </button>
      </div>
      <p className="font-mono text-[11px] text-neutral-500">
        {isSupported
          ? `Last received from another tab: ${lastMessage ?? "none yet"}`
          : "BroadcastChannel not supported in this browser."}
      </p>
    </div>
  );
}
