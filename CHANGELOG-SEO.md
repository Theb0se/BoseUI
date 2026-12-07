# SEO & AEO Changelog

## 2026-12-07 — Phase 2 Implementation

### Config & Brand Centralization
- Created `src/config/site.ts` as the single source of truth for brand name (`BoseUI`), `brandTitle` (`BoseUI — Open-Source React Library with motion`), domain (`https://boseui.site`), author (`Rishabh Bose`, `theb0se.dev@gmail.com`, `@Theb0se`), and canonical GitHub URL (`https://github.com/Theb0se/BoseUI`).
- Re-exported `SITE_CONFIG` from `src/lib/utils.ts` for backwards compatibility and updated `package.json` (`license: "MIT"`, `homepage`, `repository.url`).

### Crawlability, Indexing & Redirects
- Replaced static `public/robots.txt` and `public/sitemap.xml` with Next.js App Router `src/app/robots.ts` (allowing all search & AI crawlers including `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Applebot-Extended`) and `src/app/sitemap.ts` (including all 123 components, 73 hooks, category hubs, 20 blog posts, docs, and trust pages).
- Deduplicated component and hook routes: `generateStaticParams` now emits only canonical kebab-case slugs, and non-canonical PascalCase/camelCase slugs issue permanent `308` redirects (`permanentRedirect`).
- Updated `next.config.mjs` to use permanent redirects (`permanent: true`) for `/component` routes, rewrite `/r/registry.json` to `/registry.json`, rewrite `/components/:slug.md` and `/hooks/:slug.md` to `/api/md/...`, and emit `X-Robots-Tag: noindex, nofollow` on `/r/*.json` and `/registry.json`.
- Updated `/blocks` and `/blocks/[slug]` to use `permanentRedirect("/components")`.
- Removed global `alternates.canonical` from `src/app/layout.tsx` so child routes never inherit home's canonical URL.

### Metadata, JSON-LD & Content Templates
- Added `src/lib/seo.ts` (`buildMetadata`, `formatSeoTitle`, `formatSeoDescription`) and `src/lib/schema.ts` (`Organization`, `WebSite`, `BreadcrumbList`, `SoftwareSourceCode`, `CollectionPage`, `TechArticle`, `BlogPosting`, `FAQPage`), with unit tests in `tests/seo-schema.test.ts`.
- Fixed double brand suffix (`· BoseUI · BoseUI`) and missing `og:image` on `/blog` and `/blog/[slug]`.
- Added dedicated SSR category hub pages at `/components/category/[category]` and `/hooks/category/[category]`, and synced `COMPONENT_CATEGORIES` in `src/types/component.ts`.
- Enriched component and hook detail pages with answer-first summaries, "When to use" / "When not to use" sections, 3-question FAQs + schema, visible "Last updated" dates, and Markdown twin links.

### AEO, Trust Pages & Performance
- Added `/about`, `/privacy`, `/terms`, `/changelog`, `/rss.xml`, and `/manifest.ts`, and linked them from `Footer.tsx`.
- Split `scripts/generate-seo.ts` output into a concise `public/llms.txt` index and full `public/llms-full.txt` bundle covering components, hooks, and blog posts.
- Added `src/app/api/md/[type]/[slug]/route.ts` for clean `text/markdown` twins linked via `<link rel="alternate" type="text/markdown">`.
- Switched `/components/page.tsx` from `PULSE_COMPONENTS` (with all 123 sourceCode strings) to lightweight `CATALOG_INDEX` to cut client JS bundle size.
- Updated `scripts/seo-audit.ts` to validate `llms.txt`, `llms-full.txt`, and `catalog-index.ts` integrity.
