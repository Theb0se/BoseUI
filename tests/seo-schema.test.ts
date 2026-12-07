import { describe, it, expect } from "vitest";
import { buildMetadata, formatSeoTitle, formatSeoDescription } from "../src/lib/seo";
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildBreadcrumbSchema,
  buildSoftwareSourceCodeSchema,
  buildCollectionPageSchema,
  buildBlogPostingSchema,
  buildFaqSchema,
} from "../src/lib/schema";
import { SITE_CONFIG } from "../src/config/site";

describe("SEO & JSON-LD Schema Generators", () => {
  it("formats titles without duplicate brand suffix and clamps length", () => {
    expect(formatSeoTitle("Magnetic Button · BoseUI")).toBe("Magnetic Button · BoseUI");
    const longTitle = formatSeoTitle("Very Long Component Name That Exceeds Maximum Character Limits For SERPs");
    expect(longTitle.length).toBeLessThanOrEqual(60);
  });

  it("formats descriptions cleanly within 155 chars", () => {
    const desc = formatSeoDescription("word ".repeat(50));
    expect(desc.length).toBeLessThanOrEqual(155);
  });

  it("buildMetadata produces canonical, OG, Twitter, and optional markdown alternate", () => {
    const meta = buildMetadata({
      title: "useDebounce React Hook",
      description: "Zero-dependency SSR-safe debounce hook for React and TypeScript.",
      path: "/hooks/use-debounce",
      markdownAlternate: "/hooks/use-debounce.md",
    });
    expect(meta.alternates?.canonical).toBe(`${SITE_CONFIG.url}/hooks/use-debounce`);
    expect(meta.alternates?.types?.["text/markdown"]).toBe(`${SITE_CONFIG.url}/hooks/use-debounce.md`);
    expect(meta.openGraph?.images).toBeDefined();
    expect(meta.twitter?.creator).toBe(SITE_CONFIG.author.xHandle);
  });

  it("generates valid Organization, WebSite, BreadcrumbList, SoftwareSourceCode, CollectionPage, BlogPosting, and FAQPage schemas", () => {
    const org = buildOrganizationSchema();
    expect(org["@type"]).toBe("Organization");
    expect(org.sameAs).toContain(SITE_CONFIG.author.repo);

    const site = buildWebSiteSchema();
    expect(site["@type"]).toBe("WebSite");
    expect(site.url).toBe(SITE_CONFIG.url);

    const crumbs = buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Components", path: "/components" },
    ]);
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    expect(crumbs.itemListElement).toHaveLength(2);

    const code = buildSoftwareSourceCodeSchema({
      name: "MagneticButton",
      description: "Spring-animated magnetic button.",
      path: "/components/magnetic-button",
      category: "Buttons",
    });
    expect(code["@type"]).toBe("SoftwareSourceCode");
    expect(code.codeRepository).toBe(SITE_CONFIG.author.repo);

    const collection = buildCollectionPageSchema({
      name: "Components",
      description: "React components",
      path: "/components",
      numberOfItems: 123,
    });
    expect(collection["@type"]).toBe("CollectionPage");

    const post = buildBlogPostingSchema({
      headline: "Kinetic UI",
      description: "Article description",
      path: "/blog/kinetic-ui",
      datePublished: "2026-10-10",
      authorName: SITE_CONFIG.author.name,
    });
    expect(post["@type"]).toBe("BlogPosting");
    expect(post.image).toContain(SITE_CONFIG.ogImage);

    const faq = buildFaqSchema([{ question: "Q?", answer: "A." }]);
    expect(faq["@type"]).toBe("FAQPage");
  });
});
