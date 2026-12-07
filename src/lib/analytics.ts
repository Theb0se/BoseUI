"use client";

import { track } from "@vercel/analytics";

export function trackCopyEvent(
  kind: "cli" | "source" | "usage" | "ai_prompt",
  slug: string,
  extra?: Record<string, string>
) {
  try {
    track(`copy_${kind}`, {
      slug,
      ...extra,
    });
  } catch {
    // No-op when analytics is unavailable
  }
}

export function trackAiReferralIfPresent() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source")?.toLowerCase() || "";
    const aiSources = ["chatgpt.com", "perplexity.ai", "claude.ai", "copilot.microsoft.com"];
    if (aiSources.some((s) => utmSource.includes(s))) {
      track("ai_referral_landing", {
        source: utmSource,
        path: window.location.pathname,
      });
    }
  } catch {
    // No-op
  }
}
