import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const aiCrawlers = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
    "Perplexity-User",
    "Google-Extended",
    "GoogleOther",
    "Applebot-Extended",
    "Meta-ExternalAgent",
    "Meta-ExternalFetcher",
    "Amazonbot",
    "CCBot",
    "cohere-ai",
    "Bytespider",
    "DuckAssistBot",
    "MistralAI-User",
    "GrokBot",
  ];

  const allowPaths = [
    "/",
    "/llms.txt",
    "/llms-full.txt",
    "/pricing.md",
    "/api/md/",
    "/r/",
    "/registry.json",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: allowPaths,
        disallow: ["/api/"],
      },
      ...aiCrawlers.map((userAgent) => ({
        userAgent,
        allow: allowPaths,
        disallow: ["/api/"],
      })),
    ],
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
    host: SITE_CONFIG.url,
  };
}
