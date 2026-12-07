import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export interface BuildMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogType?: "website" | "article";
  publishedTime?: string;
  authors?: string[];
  noIndex?: boolean;
  markdownAlternate?: string;
  absoluteTitle?: boolean;
}

/**
 * Formats a concise title (targeting <= 60 chars) without double-appending brand suffix.
 */
export function formatSeoTitle(baseTitle: string, maxLen = 60): string {
  const clean = baseTitle.replace(/\s*\|\s*BoseUI$/i, "").replace(/\s*·\s*BoseUI$/i, "").trim();
  const withBrand = `${clean} · ${SITE_CONFIG.name}`;
  if (withBrand.length <= maxLen) return withBrand;
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Normalizes a meta description to fit within SERP display bounds (<= 155 chars).
 */
export function formatSeoDescription(raw: string, maxLen = 155): string {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

/**
 * Centralized Next.js Metadata generator fed from SITE_CONFIG.
 */
export function buildMetadata({
  title,
  description,
  path,
  keywords = [],
  ogType = "website",
  publishedTime,
  authors,
  noIndex = false,
  markdownAlternate,
  absoluteTitle = true,
}: BuildMetadataOptions): Metadata {
  const canonicalUrl = `${SITE_CONFIG.url}${path === "/" ? "" : path}` || SITE_CONFIG.url;
  const resolvedTitle = absoluteTitle ? formatSeoTitle(title) : title;
  const resolvedDescription = formatSeoDescription(description);

  return {
    title: absoluteTitle ? { absolute: resolvedTitle } : resolvedTitle,
    description: resolvedDescription,
    keywords: Array.from(new Set([...keywords, SITE_CONFIG.name, "React", "TypeScript"])),
    alternates: {
      canonical: canonicalUrl,
      ...(markdownAlternate
        ? {
            types: {
              "text/markdown": `${SITE_CONFIG.url}${markdownAlternate}`,
            },
          }
        : {}),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
    openGraph: {
      type: ogType,
      locale: "en_US",
      url: canonicalUrl,
      title: resolvedTitle,
      description: resolvedDescription,
      siteName: SITE_CONFIG.name,
      ...(publishedTime ? { publishedTime } : {}),
      ...(authors ? { authors } : {}),
      images: [
        {
          url: SITE_CONFIG.ogImage,
          width: 1200,
          height: 630,
          alt: resolvedTitle,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      creator: SITE_CONFIG.author.xHandle,
      images: [SITE_CONFIG.ogImage],
    },
  };
}
