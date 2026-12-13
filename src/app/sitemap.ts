import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/config/site";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";
import { TOOLS_REGISTRY } from "@/tools-lib/registry";
import { BLOG_POSTS } from "@/lib/blog";

// Normalize category names into URL-friendly slugs.
function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Ensure all generated URLs are valid absolute URLs.
function createUrl(path: string): string {
  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, "");
  const normalizedPath = path
    .split("/")
    .map((segment) => encodeURIComponent(decodeURIComponent(segment)))
    .join("/");

  return new URL(normalizedPath, `${baseUrl}/`).toString();
}

// Prevent duplicate URLs and normalize trailing slashes.
function uniqueRoutes(routes: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const seen = new Set<string>();

  return routes.filter((route) => {
    const url = route.url.replace(/\/+$/, "");

    if (seen.has(url)) return false;

    seen.add(url);
    return true;
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  // Static website pages.
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: createUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: createUrl("/components"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: createUrl("/hooks"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: createUrl("/tools"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: createUrl("/docs"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: createUrl("/docs/contributing"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: createUrl("/blog"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: createUrl("/about"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: createUrl("/changelog"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: createUrl("/privacy"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: createUrl("/terms"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Component categories.
  const componentCategories: MetadataRoute.Sitemap = [
    ...new Set(CATALOG_INDEX.map((item) => item.category)),
  ].map((category) => ({
    url: createUrl(`/components/category/${toSlug(category)}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Hook categories.
  const hookCategories: MetadataRoute.Sitemap = [
    ...new Set(HOOKS_REGISTRY.map((item) => item.category)),
  ].map((category) => ({
    url: createUrl(`/hooks/category/${toSlug(category)}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Individual components.
  const componentRoutes: MetadataRoute.Sitemap = CATALOG_INDEX.map(
    (component) => ({
      url: createUrl(`/components/${component.slug}`),
      lastModified: component.createdAt ? new Date(component.createdAt) : now,
      changeFrequency: "weekly",
      priority: component.featured ? 0.9 : 0.8,
    }),
  );

  // Individual hooks.
  const hookRoutes: MetadataRoute.Sitemap = HOOKS_REGISTRY.map((hook) => ({
    url: createUrl(`/hooks/${hook.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: hook.isNew ? 0.85 : 0.8,
  }));

  // Individual tools.
  const toolRoutes: MetadataRoute.Sitemap = TOOLS_REGISTRY.map((tool) => ({
    url: createUrl(`/tools/${tool.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: tool.isNew ? 0.85 : 0.8,
  }));

  // Blog posts.
  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: createUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // Combine and remove duplicate URLs.
  return uniqueRoutes([
    ...staticRoutes,
    ...componentCategories,
    ...hookCategories,
    ...componentRoutes,
    ...hookRoutes,
    ...toolRoutes,
    ...blogRoutes,
  ]);
}
