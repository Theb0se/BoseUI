import { describe, it, expect } from "vitest";
import {
  validateGitHubMetadata,
  computeGitHubMetadataDiff,
  MAX_GITHUB_DESCRIPTION_LEN,
} from "../scripts/sync-github";

describe("sync-github metadata validation", () => {
  it("accepts valid metadata", () => {
    const errors = validateGitHubMetadata({
      repo: "Theb0se/BoseUI",
      description: "Open-source React library with spring animations.",
      homepage: "https://boseui.site",
      topics: ["react", "framer-motion", "shadcn-ui"],
    });
    expect(errors).toEqual([]);
  });

  it("rejects descriptions over 350 chars and invalid topics", () => {
    const errors = validateGitHubMetadata({
      repo: "invalid-repo",
      description: "a".repeat(MAX_GITHUB_DESCRIPTION_LEN + 1),
      homepage: "not-a-url",
      topics: ["React", "bad_topic", "react", ...Array.from({ length: 20 }, (_, i) => `t-${i}`)],
    });
    expect(errors.length).toBeGreaterThanOrEqual(5);
  });

  it("computes diff and respects removeExtra flag", () => {
    const desired = {
      repo: "Theb0se/BoseUI",
      description: "New description",
      homepage: "https://boseui.site",
      topics: ["react", "typescript"],
    };
    const current = {
      description: "Old description",
      homepageUrl: "https://boseui.site",
      topics: ["react", "legacy-topic"],
    };

    const withoutRemove = computeGitHubMetadataDiff(current, desired, false);
    expect(withoutRemove.descriptionChanged).toBe(true);
    expect(withoutRemove.homepageChanged).toBe(false);
    expect(withoutRemove.topicsToAdd).toEqual(["typescript"]);
    expect(withoutRemove.topicsToRemove).toEqual([]);

    const withRemove = computeGitHubMetadataDiff(current, desired, true);
    expect(withRemove.topicsToRemove).toEqual(["legacy-topic"]);
  });
});
