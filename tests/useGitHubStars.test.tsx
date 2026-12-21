import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import {
  formatStarCount,
  GITHUB_REPO_API_URL,
  resetGitHubStarsCache,
} from "@/hooks/useGitHubStars";
import { GitHubStarsCount } from "@/components/layout/GitHubStarsCount";

describe("formatStarCount", () => {
  it("formats counts below 1000 as exact numbers and 1000+ compactly", () => {
    expect(formatStarCount(0)).toBe("0");
    expect(formatStarCount(42)).toBe("42");
    expect(formatStarCount(999)).toBe("999");
    expect(formatStarCount(1000)).toBe("1k");
    expect(formatStarCount(1240)).toBe("1.2k");
    expect(formatStarCount(12400)).toBe("12k");
  });
});

describe("GitHubStarsCount", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    resetGitHubStarsCache();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("fetches from api.github.com/repos/Theb0se/BoseUI once across multiple mounts", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ stargazers_count: 1420 }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    render(
      <>
        <GitHubStarsCount showIcon />
        <GitHubStarsCount showIcon />
      </>
    );

    await waitFor(() => {
      expect(screen.getAllByText("1.4k")).toHaveLength(2);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      GITHUB_REPO_API_URL,
      expect.objectContaining({
        headers: { Accept: "application/vnd.github+json" },
      })
    );
  });

  it("renders fallback gracefully when the GitHub API fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({}),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    render(<GitHubStarsCount showIcon fallback="—" />);

    await waitFor(() => {
      expect(screen.getByText("—")).toBeInTheDocument();
    });
  });
});
