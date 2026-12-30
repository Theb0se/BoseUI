"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

export function PostHogInit() {
  useEffect(() => {
    // Leave missing tokens unset and leave the client uninitialized rather than passing an empty or placeholder key.
    const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

    if (!token) {
      if (process.env.NODE_ENV === "development") {
        console.warn(
          "PostHog disabled: NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is not set in this environment."
        );
      }
      return;
    }

    // Initialize only once, even under React strict mode's double effect invocation.
    if (posthog.__loaded) return;

    posthog.init(token, {
      api_host: "/ingest",
      // The PostHog app for your region
      ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes("eu.")
        ? "https://eu.posthog.com"
        : "https://us.posthog.com",
      // Include the defaults option as required by PostHog
      defaults: "2026-08-30",
      // Enables capturing unhandled exceptions via Error Tracking
      capture_exceptions: true,
      // Turn on debug in development mode
      debug: process.env.NODE_ENV === "development",
    });
  }, []);

  return null;
}
