import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { CATALOG_INDEX } from "@/registry/catalog-index";
import { HOOKS_REGISTRY } from "@/hooks-lib/registry";
import { TOOLS_REGISTRY } from "@/tools-lib/registry";
import { BLOG_POSTS } from "@/lib/blog";

function toCategorySlug(category: string): string {
  return category.toLowerCase().replace(/\s+/g, "-");
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date().toISOString().slice(0, 10);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_CONFIG.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_CONFIG.url}/components`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_CONFIG.url}/hooks`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_CONFIG.url}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_CONFIG.url}/docs`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_CONFIG.url}/docs/contributing`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_CONFIG.url}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_CONFIG.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_CONFIG.url}/changelog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_CONFIG.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_CONFIG.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const componentCategories = Array.from(
    new Set(CATALOG_INDEX.map((c) => c.category))
  ).map((cat) => ({
    url: `${SITE_CONFIG.url}/components/category/${toCategorySlug(cat)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const hookCategories = Array.from(
    new Set(HOOKS_REGISTRY.map((h) => h.category))
  ).map((cat) => ({
    url: `${SITE_CONFIG.url}/hooks/category/${toCategorySlug(cat)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const componentRoutes: MetadataRoute.Sitemap = CATALOG_INDEX.map((comp) => ({
    url: `${SITE_CONFIG.url}/components/${comp.slug}`,
    lastModified: comp.createdAt || now,
    changeFrequency: "weekly",
    priority: comp.featured ? 0.9 : 0.8,
  }));

  const hookRoutes: MetadataRoute.Sitemap = HOOKS_REGISTRY.map((hook) => ({
    url: `${SITE_CONFIG.url}/hooks/${hook.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: hook.isNew ? 0.85 : 0.8,
  }));

  const toolRoutes: MetadataRoute.Sitemap = TOOLS_REGISTRY.map((tool) => ({
    url: `${SITE_CONFIG.url}/tools/${tool.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: tool.isNew ? 0.85 : 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_CONFIG.url}/blog/${post.slug}`,
    lastModified: post.date,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...componentCategories,
    ...hookCategories,
    ...componentRoutes,
    ...hookRoutes,
    ...toolRoutes,
    ...blogRoutes,
  ];
}
