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
  // Derive real last-modified dates from catalog and blog content rather than build time.
  const latestComponentDate = CATALOG_INDEX.reduce<Date>((latest, item) => {
    if (!item.createdAt) return latest;
    const d = new Date(item.createdAt);
    return Number.isNaN(d.getTime()) || d <= latest ? latest : d;
  }, new Date("2026-01-01"));

  const latestBlogDate = BLOG_POSTS.reduce<Date>((latest, post) => {
    const d = new Date(post.date);
    return Number.isNaN(d.getTime()) || d <= latest ? latest : d;
  }, new Date("2026-01-01"));

  const latestSiteDate =
    latestComponentDate > latestBlogDate ? latestComponentDate : latestBlogDate;

  const categoryLatestDate = (category: string): Date => {
    return CATALOG_INDEX.filter((c) => c.category === category).reduce<Date>(
      (latest, item) => {
        if (!item.createdAt) return latest;
        const d = new Date(item.createdAt);
        return Number.isNaN(d.getTime()) || d <= latest ? latest : d;
      },
      latestComponentDate,
    );
  };

  // Static website pages.
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: createUrl("/"),
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: createUrl("/components"),
      lastModified: latestComponentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: createUrl("/hooks"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: createUrl("/tools"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: createUrl("/docs"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: createUrl("/docs/contributing"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: createUrl("/blog"),
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: createUrl("/about"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: createUrl("/changelog"),
      lastModified: latestSiteDate,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: createUrl("/privacy"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: createUrl("/terms"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Component categories.
  const componentCategories: MetadataRoute.Sitemap = [
    ...new Set(CATALOG_INDEX.map((item) => item.category)),
  ].map((category) => ({
    url: createUrl(`/components/category/${toSlug(category)}`),
    lastModified: categoryLatestDate(category),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Hook categories.
  const hookCategories: MetadataRoute.Sitemap = [
    ...new Set(HOOKS_REGISTRY.map((item) => item.category)),
  ].map((category) => ({
    url: createUrl(`/hooks/category/${toSlug(category)}`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Individual components.
  const componentRoutes: MetadataRoute.Sitemap = CATALOG_INDEX.map(
    (component) => ({
      url: createUrl(`/components/${component.slug}`),
      ...(component.createdAt
        ? { lastModified: new Date(component.createdAt) }
        : {}),
      changeFrequency: "weekly",
      priority: component.featured ? 0.9 : 0.8,
    }),
  );

  // Individual hooks.
  const hookRoutes: MetadataRoute.Sitemap = HOOKS_REGISTRY.map((hook) => ({
    url: createUrl(`/hooks/${hook.slug}`),
    changeFrequency: "weekly",
    priority: hook.isNew ? 0.85 : 0.8,
  }));

  // Individual tools.
  const toolRoutes: MetadataRoute.Sitemap = TOOLS_REGISTRY.map((tool) => ({
    url: createUrl(`/tools/${tool.slug}`),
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
