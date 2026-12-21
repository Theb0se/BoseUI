"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/config/site";

export const GITHUB_REPO_API_URL = `https://api.github.com/repos/${SITE_CONFIG.repoSlug}`;
const CACHE_KEY = `boseui:github-stars:${SITE_CONFIG.repoSlug}`;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface CachedStarsEntry {
  count: number;
  timestamp: number;
}

interface GitHubRepoResponse {
  stargazers_count?: unknown;
}

let memoryCache: CachedStarsEntry | null = null;
let inflightRequest: Promise<number | null> | null = null;

/**
 * Formats a star count compactly (e.g. 42 -> "42", 1200 -> "1.2k", 1000 -> "1k").
 */
export function formatStarCount(count: number): string {
  if (count >= 1000) {
    const scaled = count / 1000;
    const rounded = scaled >= 10 ? Math.round(scaled) : Math.round(scaled * 10) / 10;
    return `${rounded}k`;
  }
  return count.toLocaleString("en-US");
}

function readSessionCache(): CachedStarsEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedStarsEntry>;
    if (
      typeof parsed.count === "number" &&
      Number.isFinite(parsed.count) &&
      typeof parsed.timestamp === "number" &&
      Date.now() - parsed.timestamp < CACHE_TTL_MS
    ) {
      return { count: parsed.count, timestamp: parsed.timestamp };
    }
  } catch {
    // Ignore storage access errors (private browsing, quota, etc.)
  }
  return null;
}

function writeSessionCache(entry: CachedStarsEntry): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage access errors
  }
}

async function fetchGitHubStars(): Promise<number | null> {
  if (memoryCache && Date.now() - memoryCache.timestamp < CACHE_TTL_MS) {
    return memoryCache.count;
  }

  const stored = readSessionCache();
  if (stored) {
    memoryCache = stored;
    return stored.count;
  }

  if (inflightRequest) {
    return inflightRequest;
  }

  inflightRequest = (async () => {
    try {
      const response = await fetch(GITHUB_REPO_API_URL, {
        headers: {
          Accept: "application/vnd.github+json",
        },
      });

      if (!response.ok) return null;

      const data = (await response.json()) as GitHubRepoResponse;
      if (
        typeof data.stargazers_count !== "number" ||
        !Number.isFinite(data.stargazers_count)
      ) {
        return null;
      }

      const entry: CachedStarsEntry = {
        count: data.stargazers_count,
        timestamp: Date.now(),
      };
      memoryCache = entry;
      writeSessionCache(entry);
      return entry.count;
    } catch {
      return null;
    } finally {
      inflightRequest = null;
    }
  })();

  return inflightRequest;
}

export interface UseGitHubStarsResult {
  /** Raw numeric star count when loaded, or null while loading / unavailable */
  stars: number | null;
  /** Compact formatted star count (e.g. "42" or "1.2k"), or null */
  formatted: string | null;
  /** True during the initial network fetch */
  loading: boolean;
}

/**
 * Fetches and caches the live BoseUI GitHub stargazers count from
 * https://api.github.com/repos/Theb0se/BoseUI with request deduplication.
 */
export function useGitHubStars(): UseGitHubStarsResult {
  const [stars, setStars] = useState<number | null>(() => {
    if (memoryCache && Date.now() - memoryCache.timestamp < CACHE_TTL_MS) {
      return memoryCache.count;
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(stars === null);

  useEffect(() => {
    let active = true;

    const cached =
      memoryCache && Date.now() - memoryCache.timestamp < CACHE_TTL_MS
        ? memoryCache
        : readSessionCache();

    if (cached) {
      memoryCache = cached;
      setStars(cached.count);
      setLoading(false);
      return;
    }

    fetchGitHubStars().then((count) => {
      if (!active) return;
      if (count !== null) {
        setStars(count);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return {
    stars,
    formatted: stars !== null ? formatStarCount(stars) : null,
    loading,
  };
}

/**
 * Clears in-memory and session caches (useful for unit tests).
 */
export function resetGitHubStarsCache(): void {
  memoryCache = null;
  inflightRequest = null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(CACHE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
}
