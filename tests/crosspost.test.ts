import { describe, it, expect } from "vitest";
import {
  buildCanonicalUrl,
  normalizeTags,
  preparePost,
  rewriteRelativeUrls,
  runPreflight,
  htmlToMarkdown,
  type LoadedPost,
} from "../scripts/crosspost/shared";
import { buildDevToPayload } from "../scripts/crosspost/devto";
import { SITE_CONFIG } from "../src/config/site";

describe("Cross-posting pipeline", () => {
  it("always builds canonical URLs pointing to SITE_CONFIG.url", () => {
    const url = buildCanonicalUrl("future-of-frontend-development-kinetic-ui");
    expect(url).toBe(`${SITE_CONFIG.url}/blog/future-of-frontend-development-kinetic-ui`);
    expect(url.startsWith(SITE_CONFIG.url)).toBe(true);
  });

  it("rewrites relative markdown links and image URLs to absolute URLs", () => {
    const md = "Read [docs](/docs) and see ![demo](/OG.png) or [ext](https://example.com).";
    const out = rewriteRelativeUrls(md, "https://boseui.site");
    expect(out).toContain("[docs](https://boseui.site/docs)");
    expect(out).toContain("![demo](https://boseui.site/OG.png)");
    expect(out).toContain("[ext](https://example.com)");
  });

  it("normalizes tags to max 4 lowercase alphanumeric strings", () => {
    expect(
      normalizeTags(["Framer Motion", "React-19", "Tailwind CSS", "UI/UX", "ExtraTag"])
    ).toEqual(["framermotion", "react19", "tailwindcss", "uiux"]);
  });

  it("fails clearly when unsupported custom JSX components remain", () => {
    expect(() => htmlToMarkdown("<p>Hi</p><CustomDemoWidget />")).toThrow(
      /Unsupported custom component <CustomDemoWidget>/
    );
  });

  it("preparePost appends canonical footer and builds dev.to payload with SITE_CONFIG canonical_url", () => {
    const post: LoadedPost = {
      slug: "test-post",
      title: "Test Post",
      summary: "Summary text",
      tags: ["react", "typescript"],
      date: "2026-10-10",
      markdown: "See [components](/components).",
      canonicalUrl: buildCanonicalUrl("test-post"),
    };
    const prepared = preparePost(post);
    expect(prepared.markdown).toContain("https://boseui.site/components");
    expect(prepared.markdown).toContain(`Originally published at ${SITE_CONFIG.url}/blog/test-post.`);

    const payload = buildDevToPayload(prepared, false);
    expect(payload.article.canonical_url).toBe(`${SITE_CONFIG.url}/blog/test-post`);
    expect(payload.article.published).toBe(false);
  });

  it("runPreflight validates HTTP 200 + title presence, post age, and duplicate state", async () => {
    const post: LoadedPost = {
      slug: "test-post",
      title: "Test Post Title",
      summary: "Summary",
      tags: ["react"],
      date: "2026-10-10",
      markdown: "Body",
      canonicalUrl: buildCanonicalUrl("test-post"),
    };

    const okFetch = async () =>
      new Response("<html><title>Test Post Title</title><h1>Test Post Title</h1></html>", {
        status: 200,
      });

    const pass = await runPreflight(post, { posts: {} }, "devto", {
      fetchFn: okFetch as typeof fetch,
      nowMs: Date.parse("2026-10-12T00:00:00Z"),
    });
    expect(pass.ok).toBe(true);

    const tooNew = await runPreflight(post, { posts: {} }, "devto", {
      fetchFn: okFetch as typeof fetch,
      nowMs: Date.parse("2026-10-10T02:00:00Z"),
    });
    expect(tooNew.ok).toBe(false);
    expect(tooNew.errors[0]).toMatch(/old/);

    const fail404 = await runPreflight(post, { posts: {} }, "devto", {
      fetchFn: (async () => new Response("Not Found", { status: 404 })) as typeof fetch,
      nowMs: Date.parse("2026-10-12T00:00:00Z"),
    });
    expect(fail404.ok).toBe(false);
  });
});
