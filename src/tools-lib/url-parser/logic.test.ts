import { describe, expect, it } from "vitest";
import { buildQueryString, parseUrlDetails } from "./logic";

describe("url-parser logic", () => {
  it("breaks down full URLs into parts and decoded query params", () => {
    const res = parseUrlDetails(
      "https://alice@boseui.site:8443/tools/url-parser?q=hello+world&tag=ui#section"
    );
    expect(res.ok).toBe(true);
    expect(res.isRelativeWarning).toBe(false);
    expect(res.protocol).toBe("https:");
    expect(res.username).toBe("alice");
    expect(res.host).toBe("boseui.site:8443");
    expect(res.port).toBe("8443");
    expect(res.pathname).toBe("/tools/url-parser");
    expect(res.hash).toBe("#section");
    expect(res.queryParams).toEqual([
      { key: "q", value: "hello world" },
      { key: "tag", value: "ui" },
    ]);
  });

  it("warns on relative URLs and rejects invalid URLs", () => {
    const rel = parseUrlDetails("/docs/getting-started?tab=cli");
    expect(rel.ok).toBe(true);
    expect(rel.isRelativeWarning).toBe(true);
    expect(rel.pathname).toBe("/docs/getting-started");

    const invalid = parseUrlDetails("http://[::1");
    expect(invalid.ok).toBe(false);
  });

  it("builds encoded query strings and normalizes UTM tags", () => {
    const built = buildQueryString({
      baseUrl: "https://boseui.site/tools",
      rows: [{ key: "ref", value: "home page" }],
      utm: {
        source: "Twitter X",
        medium: "Social",
        campaign: "Batch 2",
        term: "",
        content: "",
      },
      normalizeUtmLowercase: true,
    });
    expect(built.error).toBeUndefined();
    expect(built.fullUrl).toBe(
      "https://boseui.site/tools?ref=home+page&utm_source=twitter-x&utm_medium=social&utm_campaign=batch-2"
    );
  });
});
