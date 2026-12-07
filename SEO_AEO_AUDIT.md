# BoseUI Technical SEO & AEO Audit (Phase 1)

**Target site:** `https://boseui.site` (Next.js 14.2.35 App Router, TypeScript, Tailwind CSS)  
**Audit scope:** Read-only code inspection, production build (`npm run build`), local crawl of built routes (`next start`), asset/bundle inspection, and verification against current official search & AI crawler documentation.

---

## Official Documentation Contradictions & Updates

Before implementing Phase 2, note where current official documentation differs from assumptions in the audit brief:

1. **Google Sitelinks Search Box (`WebSite.potentialAction` / `SearchAction`) is deprecated.**  
   Google retired the Sitelinks Search Box feature in late 2024. Keep `WebSite` JSON-LD with `name`, `alternateName`, and `url` for **Site Name** recognition, and omit `SearchAction` (or treat it as non-rich-result Schema.org metadata).
2. **`FAQPage` rich results are retired for standard sites.**  
   Google removed standard `FAQPage` SERP accordions and phased out FAQ reporting in Search Console and the Rich Results Test. `FAQPage` remains valid Schema.org and is still useful for LLM/answer-engine extraction, so only emit it where a visible FAQ exists—without expecting Google SERP dropdowns.
3. **`HowTo` rich results are deprecated in Google Search.**  
   Do not expect Google Rich Results from `HowTo` schema; keep numbered install steps in clean semantic HTML (`<ol>`) for users and AI extraction.
4. **Anthropic now uses three separate crawler user-agents.**  
   In addition to `ClaudeBot` (training) and `Claude-User` (user-triggered live fetch), Anthropic documents **`Claude-SearchBot`** (search indexing). Blocking `ClaudeBot` opts out of model training while allowing `Claude-SearchBot` and `Claude-User` preserves Claude search/citation visibility.
5. **`llms.txt` conventions (`llmstxt.org`).**  
   `llms.txt` is meant to be a **concise curated Markdown index** linking to individual `.md` resources, paired with `llms-full.txt` for the complete concatenated bundle. Currently `public/llms.txt` is a 290 KB monolithic dump and `/llms-full.txt` returns `404`.

---

## Executive Summary

| Metric / Signal | Current State | Risk |
| --- | --- | --- |
| Built component & hook paths | 246 component paths (123 × 2) + 146 hook paths (73 × 2) | **Critical** (duplicate HTTP 200 URLs) |
| `public/sitemap.xml` coverage | 147 URLs (omits all 73 hooks, `/hooks`, `/docs/contributing`) | **Critical** |
| `/r/*.json` indexability | `Allow: /r/` in `robots.txt`, no `X-Robots-Tag: noindex` | **High** |
| Blog `<title>` & `og:image` | Double suffix (`· BoseUI · BoseUI`, 89 chars) + `og:image: null` | **High** |
| Client JS bundle size | `/` 382 kB, `/components` **526 kB**, `/components/[slug]` **414 kB** | **High** |
| Schema coverage | Missing on `/components`, `/hooks`, `/hooks/[slug]`, `/blog`, `/docs`; no `Organization`/`WebSite` on `/` | **High** |
| Entity & trust pages | `/about`, `/privacy`, `/terms`, `/changelog` all return `404` | **High** |
| First-100-words SSR order | Sidebar nav HTML precedes `<main>` H1/summary on component, hook, and docs pages | **Medium** |

---

## Section A — Crawlability & Indexing

### Findings

1. **[Critical] Duplicate HTTP 200 pages for every component (123×2) and hook (73×2)**  
   - **Files:** `src/app/components/[slug]/page.tsx` (`generateStaticParams` lines 28–33), `src/app/hooks/[slug]/page.tsx` (`generateStaticParams` lines 21–26)  
   - **Problem:** Both `generateStaticParams` functions emit `{ slug: kebab }` AND `{ slug: PascalCase/camelCase }`. Crawling `/components/MagneticButton` and `/hooks/useDebounce` returns **HTTP 200** with identical HTML rather than a permanent redirect. This doubles static build output (422 pages instead of ~226) and splits crawl signals.  
   - **Fix:** Emit only canonical kebab-case slugs in `generateStaticParams`, and in the page component (or Next.js `redirects()`) issue a `308`/`301` `permanentRedirect` when `slug !== canonicalSlug`.  
   - **Effort:** S (1–2h)

2. **[Critical] `sitemap.xml` misses all 73 hooks, `/hooks`, and `/docs/contributing`**  
   - **File:** `scripts/generate-seo.ts` (lines 60–97)  
   - **Problem:** `public/sitemap.xml` only includes `/`, `/components`, `/docs`, `/blog`, 123 `/components/[slug]`, and 20 `/blog/[slug]` (147 URLs total). All 73 `/hooks/[slug]` pages, `/hooks`, `/docs/contributing`, and upcoming `/about` / `/changelog` pages are absent.  
   - **Fix:** Migrate to Next.js native `src/app/sitemap.ts` (or expand `generate-seo.ts` to include hooks, docs, and trust pages, or split into sitemap index by section). Ensure accurate `lastmod` dates.  
   - **Effort:** S (1–2h)

3. **[High] `/r/*.json` registry manifests are crawlable/indexable**  
   - **Files:** `scripts/generate-seo.ts` (lines 100–110), `public/robots.txt`, `next.config.mjs`  
   - **Problem:** `public/robots.txt` explicitly includes `Allow: /r/`, and `/r/magnetic-button.json` returns `200` with no `X-Robots-Tag: noindex` header. Raw JSON manifests can pollute search results.  
   - **Fix:** Add `X-Robots-Tag: noindex, nofollow` response headers for `/r/:path*.json` and `/registry.json` in `next.config.mjs` `headers()`, and remove `Allow: /r/` from `robots.txt` (or disallow `/r/` for search engines while keeping it fetchable by CLI/agents as decided).  
   - **Effort:** S (30m)

4. **[High] Temporary `307` redirects on `/component`, `/component/:slug`, `/blocks`, `/blocks/:slug`**  
   - **Files:** `next.config.mjs` (lines 8–21), `src/app/blocks/page.tsx`, `src/app/blocks/[slug]/page.tsx`, `src/app/components/[slug]/page.tsx` (lines 296–307)  
   - **Problem:** `next.config.mjs` uses `permanent: false` (`307`). `/blocks` and `/blocks/[slug]` call `redirect("/components")` (`307`), while `src/app/components/[slug]/page.tsx` still renders internal `<Link href="/blocks/${comp.slug}">` links for block items—creating internal redirect chains.  
   - **Fix:** Set `permanent: true` (`308`) in `next.config.mjs`, use `permanentRedirect` (or remove dead `/blocks` internal links in `components/[slug]/page.tsx`).  
   - **Effort:** S (30m)

5. **[Medium] Root `layout.tsx` sets `alternates.canonical: SITE_CONFIG.url` globally**  
   - **File:** `src/app/layout.tsx` (lines 50–52)  
   - **Problem:** Any child route that forgets to override `alternates.canonical` inherits `https://boseui.site` (home) as its canonical, which would tell Google that route is a duplicate of `/`.  
   - **Fix:** Remove `alternates.canonical` from `src/app/layout.tsx` and set per-route canonicals explicitly in `src/app/page.tsx` and via a shared `buildMetadata()` helper enforced at build time.  
   - **Effort:** S (30m)

6. **[Low] `/r/registry.json` returns `404`; root registry is at `/registry.json`**  
   - **Files:** `scripts/generate-registry.ts`, `public/registry.json`  
   - **Problem:** Agents or users checking `/r/registry.json` (common shadcn convention) get a `404`.  
   - **Fix:** Either also emit/serve `/r/registry.json` or redirect/rewrite `/r/registry.json` -> `/registry.json`.  
   - **Effort:** S (15m)

---

## Section B — On-Page SEO & Content Templates

### Crawl Observations Across Templates

| Template | Sample URL | Rendered `<title>` (len) | Meta Desc (len) | H1 | JSON-LD | Main Words |
| --- | --- | --- | --- | --- | --- | --- |
| Home | `/` | 48 chars | 143 chars | 1 | `SoftwareApplication`, `FAQPage` | 467 |
| Components Index | `/components` | 61 chars | 138 chars | 1 | **None (0)** | 4,187 |
| Component Page | `/components/magnetic-button` | **65 chars** | 131 chars | 1 | `SoftwareSourceCode`, `BreadcrumbList` | 851 |
| Component Page | `/components/git-hub-contribution-graph` | **75 chars** | **181 chars** | 1 | `SoftwareSourceCode`, `BreadcrumbList` | 1,032 |
| Hooks Index | `/hooks` | 61 chars | **100 chars** | 1 | **None (0)** | 2,074 |
| Hook Page | `/hooks/use-debounce` | 49 chars | **171 chars** | 1 | **None (0)** | 560 |
| Blog Index | `/blog` | 53 chars | 133 chars | 1 | **None (0)** | 489 |
| Blog Post | `/blog/future-of-frontend-development-kinetic-ui` | **89 chars** (`· BoseUI · BoseUI`) | 148 chars | 1 | `BlogPosting` | 234 |
| Docs | `/docs` | **38 chars** | **82 chars** | 1 | **None (0)** | 705 |
| Contributing | `/docs/contributing` | **27 chars** | **85 chars** | 1 | **None (0)** | 1,353 |

### Findings

7. **[High] Double brand suffix & missing `og:image` on Blog posts**  
   - **Files:** `src/app/blog/[slug]/page.tsx` (lines 26–47), `src/app/blog/page.tsx`  
   - **Problem:** `blog/[slug]/page.tsx` sets `title: "${post.title} · ${SITE_CONFIG.name}"` without `{ absolute: ... }`, so `layout.tsx` `template: "%s · BoseUI"` appends `· BoseUI` a second time (`... · BoseUI · BoseUI`, 89+ chars). Both `/blog` and `/blog/[slug]` also have `og:image: null`.  
   - **Fix:** Centralize metadata generation in one helper (`src/lib/seo.ts`), remove manual suffixing when using the layout template, and attach `SITE_CONFIG.ogImage` (or dynamic OG route) to all blog pages.  
   - **Effort:** S (1h)

8. **[High] Title & meta description lengths out of target bounds (50–60 / 130–155 chars)**  
   - **Files:** `src/app/components/[slug]/page.tsx`, `src/app/hooks/[slug]/page.tsx`, `src/app/hooks/page.tsx`, `src/app/docs/page.tsx`, `src/app/docs/contributing/page.tsx`, `src/components/ui/*.meta.ts`, `src/hooks-lib/registry.ts`  
   - **Problem:** Component titles use `"${title} — React Tailwind Framer Motion Component | ${SITE_CONFIG.name}"` (65–85+ chars, truncated in SERPs). `/docs` (38/82), `/docs/contributing` (27/85), and `/hooks` (desc 100) are under-optimized; many component/hook descriptions exceed 155 chars.  
   - **Fix:** Update title templates and `buildMetadata()` to clamp/format titles to 50–60 chars (primary keyword first) and descriptions to 130–155 chars, enforced by CI audit.  
   - **Effort:** M (2–3h)

9. **[High] Thin/incomplete content on Component & Hook pages (missing When to Use / When Not to Use / FAQ / Last Updated)**  
   - **Files:** `src/app/components/[slug]/page.tsx`, `src/app/hooks/[slug]/page.tsx`  
   - **Problem:** Component pages include Preview, Usage/Code, Install, Props, Features & A11y, and 3 Related Primitives, but lack **"When to use"**, **"When not to use"**, a **component-specific FAQ (3–5 questions)**, and a visible **"Last updated"** date. Hook pages similarly lack "When to use", "When not to use", FAQ, related hooks, and "Last updated". Blog posts average ~230–300 words (`mainWordCount: 234` on sampled post), which is thin for competitive developer queries.  
   - **Fix:** Add structured "When to use", "When not to use", 3–5 item FAQ, related items, and visible "Last updated" metadata to component and hook templates (and enrich top blog posts).  
   - **Effort:** L (6–10h across metadata + templates)

10. **[Medium] Category hub links point to `/components?category=...` which ignores query params**  
    - **Files:** `src/app/components/[slug]/page.tsx` (line 422), `src/app/components/page.tsx` (lines 29–31), `src/types/component.ts` (lines 3–26)  
    - **Problem:** "View all {category}" links to `/components?category=...`, but `ComponentsDirectoryPage` initializes `selectedCategory` with `useState("All")` and never reads `searchParams`. Furthermore, there are no dedicated crawlable category hub pages (`/components/category/[category]`, `/hooks/category/[category]`), and `COMPONENT_CATEGORIES` omits `Fullstack` (2) and `Build Tools` (1) present in `.meta.ts`.  
    - **Fix:** Add dedicated SSR category hub routes (`/components/category/[category]` and `/hooks/category/[category]`) linked from breadcrumbs, cards, and directory filters, and sync `COMPONENT_CATEGORIES`.  
    - **Effort:** M (3–4h)

11. **[Medium] Sidebar HTML appears before `<main>` H1 in initial SSR HTML**  
    - **Files:** `src/app/components/layout.tsx`, `src/app/hooks/layout.tsx`, `src/app/docs/layout.tsx`  
    - **Problem:** In the SSR HTML crawl, the first 100 words of `<main>` / body content are dominated by the sidebar category tree (`"Browse Components 123 Components / Overview..."`) before the page's actual `<h1>` and answer-first summary.  
    - **Fix:** Wrap the sidebar in `<aside>` outside `<main>` so `<main>` starts directly with breadcrumbs, `<h1>`, and the answer-first summary.  
    - **Effort:** S (1h)

12. **[Delivered] Keyword-to-page map created**  
    - **File:** `docs/seo/keyword-map.md` (222 unique canonical queries across 6 core/hub pages, 123 components, 73 hooks, and 20 blog posts, with zero cannibalization).

---

## Section C — Structured Data (JSON-LD)

### Findings

13. **[High] Missing `Organization` & `WebSite` schema on Home, and zero JSON-LD on 6 templates**  
    - **Files:** `src/app/page.tsx`, `src/app/components/page.tsx`, `src/app/hooks/page.tsx`, `src/app/hooks/[slug]/page.tsx`, `src/app/blog/page.tsx`, `src/app/docs/page.tsx`, `src/app/docs/contributing/page.tsx`  
    - **Problem:**  
      - `/` has `SoftwareApplication` + `FAQPage`, but lacks `Organization` / `Person` (`sameAs` links to GitHub, LinkedIn, Portfolio) and `WebSite` (for Site Name).  
      - `/hooks/[slug]` has **no JSON-LD** (`SoftwareSourceCode`, `BreadcrumbList`).  
      - `/components`, `/hooks`, `/blog`, `/docs`, and `/docs/contributing` have **no JSON-LD** (`CollectionPage` / `TechArticle` / `BreadcrumbList`).  
      - `src/app/page.tsx` hardcodes `BoseUI` / `Rishabh Bose` / `https://boseui.site` instead of deriving from `SITE_CONFIG`.  
    - **Fix:** Build typed JSON-LD generator helpers in `src/lib/schema.ts` fed directly from `SITE_CONFIG` and registry data, with Vitest schema validation tests.  
    - **Effort:** M (3h)

---

## Section D — Technical Performance & Assets

### Findings

14. **[High] Heavy client JS bundles on `/components` (526 kB), `/components/[slug]` (414 kB), and `/` (382 kB)**  
    - **Files:** `src/app/components/page.tsx`, `src/app/components/[slug]/page.tsx`, `src/components/docs/preview.tsx`, `src/registry/generated-catalog.tsx`  
    - **Problem:** `src/app/components/page.tsx` is marked `"use client"` and imports `PULSE_COMPONENTS` (including full `sourceCode` strings for all 123 components!), inflating First Load JS to **526 kB**. `ComponentPreview` eagerly imports dozens of heavy simulation/background components.  
    - **Fix:** Make `/components/page.tsx` a Server Component that passes lightweight `CATALOG_INDEX` summaries (without `sourceCode`) to a small client filter island, and lazy-load heavy preview demos with `next/dynamic`. Target `< 180 kB` First Load JS on content pages.  
    - **Effort:** L (4–6h)

15. **[High] Oversized PNG assets in `public/` & missing `manifest.webmanifest`**  
    - **Files:** `public/ai-agent.png` (**3.06 MB**), `public/boseui-logo.png` (**319 KB**, rendered in Navbar & Footer on every page), `src/app/layout.tsx`  
    - **Problem:** A 319 KB PNG logo in global layout and 3.06 MB PNG asset hurt transfer size and LCP; no web app manifest exists, and there are no dynamic per-route OG images (`/OG.png` is reused everywhere, and omitted on `/blog`).  
    - **Fix:** Compress/convert `boseui-logo.png` and `ai-agent.png` (WebP/SVG, `< 20 KB` logo), add `src/app/manifest.ts`, and add dynamic `opengraph-image.tsx` (or per-template OG images).  
    - **Effort:** M (2–3h)

16. **[Low] `next/image` lint warnings (`@next/next/no-img-element`)**  
    - **Files:** `MagneticAvatarStack.tsx`, `RevealCardGrid.tsx`, `Sidebar.tsx`, `SpatialCanvasGallery.tsx`, `StackDeckGallery.tsx`, `StoryCards.tsx`  
    - **Problem:** Raw `<img>` tags trigger Next.js lint warnings during `next build`.  
    - **Fix:** Add explicit `width`/`height` + `loading="lazy"` or migrate docs/gallery demos to `next/image` where appropriate.  
    - **Effort:** S (1h)

---

## Section E — AEO (Answer Engine Optimization)

### Findings

17. **[Critical] No AI crawler rules in `robots.txt`**  
    - **File:** `scripts/generate-seo.ts` / `public/robots.txt`  
    - **Problem:** `robots.txt` has only `User-agent: *`. It does not explicitly allow AI search & user-triggered agents (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`) or express an intentional policy on training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`).  
    - **Fix:** Generate `src/app/robots.ts` with explicit blocks for each major AI crawler per your policy decision.  
    - **Effort:** S (30m)

18. **[High] `/llms.txt` is a 290 KB dump (missing hooks) and `/llms-full.txt` is 404; no Markdown twins**  
    - **File:** `scripts/generate-seo.ts`  
    - **Problem:** `public/llms.txt` is 290,184 bytes and only covers 123 UI components + 20 blog posts (omitting all 73 hooks). `/llms-full.txt` returns `404`. There are no clean Markdown endpoints (e.g. `/components/[slug].md` or `/hooks/[slug].md`) or `<link rel="alternate" type="text/markdown">` tags.  
    - **Fix:** Split into concise `/llms.txt` index + complete `/llms-full.txt` (including components, hooks, docs, blog), and expose Markdown twins linked via `<link rel="alternate" type="text/markdown">`.  
    - **Effort:** M (3–4h)

19. **[High] Brand ambiguity ("Bose" audio brand) & missing entity/authorship pages**  
    - **Files:** `src/app/about/page.tsx` (404), `src/app/changelog/page.tsx` (404), `README.md`, `package.json`  
    - **Problem:** Searching "Bose UI" or "Bose" overlaps heavily with Bose Corporation (audio). Without an `/about` page, author page/bio with `sameAs` schema, consistent repo naming (`github.com/Theb0se/BoseUI` vs `package.json` `bose-ui.git`), and a public `/changelog` + RSS feed, AI engines have weaker entity grounding and freshness signals.  
    - **Fix:** Disambiguate consistently as **"BoseUI — Open-Source React & Framer Motion UI Component Library by Rishabh Bose"**, unify `SITE_CONFIG` + `package.json`, and ship `/about`, `/changelog`, and `/rss.xml`.  
    - **Effort:** M (3–4h)

20. **[Medium] No answer-first summary structure or AI referral / copy-event tracking**  
    - **Files:** `src/app/layout.tsx`, `src/components/docs/QuickCliCopyButton.tsx`, `src/components/docs/InstallTabs.tsx`, `src/components/sections/RecentlyAddedSection.tsx`  
    - **Problem:** `@vercel/analytics` is mounted in `layout.tsx`, but CLI copy and code copy buttons do not fire custom `track()` events, and there is no `utm_source` AI-referral segmentation helper.  
    - **Fix:** Add `@vercel/analytics` custom events (`copy_cli_command`, `copy_source_code`, `copy_usage_code`, `ai_referral_landing`) and answer-first opening paragraphs on every item page.  
    - **Effort:** S (1–2h)

---

## Section F — Off-Site, Trust & Hardcoded Brand Audit (Report Only)

### Missing Trust & Legal Pages (all currently `404`)
- `/about` (project mission, creator credentials, disambiguation from Bose audio)
- `/privacy` (Vercel Analytics / Speed Insights / localStorage theme note)
- `/terms` & MIT license summary (plus `"license": "MIT"` in `package.json` and `LICENSE` check)
- `/changelog` (version history & freshness dates)

### Weak / Missing Off-Site Presence (Manual Tasks)
- `package.json` has `"homepage": undefined`, `"license": undefined`, and `"repository.url": "https://github.com/Theb0se/bose-ui.git"` (differs in casing from `SITE_CONFIG.author.repo`: `https://github.com/Theb0se/BoseUI`).
- Submit to shadcn community registry directories, `awesome-shadcn-ui` / `awesome-react-components`, npm package README/keywords, Product Hunt, dev.to / Hashnode canonical cross-posts, and ensure GitHub repo topics (`react`, `framer-motion`, `tailwindcss`, `shadcn-ui`, `typescript`, `react-hooks`) match `SITE_CONFIG`.

### Hardcoded Brand, Domain & Handle Locations (to centralize in `src/config/site.ts`)
Currently `SITE_CONFIG` lives in `src/lib/utils.ts` (instead of `src/config/site.ts`). Hardcoded occurrences found across:
- `src/lib/utils.ts` (6) — `SITE_CONFIG` definition
- `src/app/layout.tsx` (4) — `template: "%s · BoseUI"`, `"BoseUI"`, `"Bose UI"`, `"@Theb0se"`
- `src/app/page.tsx` (9) — `jsonLd` `"BoseUI"`, `"Rishabh Bose"`, `"https://boseui.site"`
- `src/app/components/[slug]/page.tsx` — `"@Theb0se"`
- `src/app/hooks/[slug]/page.tsx` — `"BoseUI"` in keywords
- `src/app/not-found.tsx` (1) — `"BoseUI"`
- `src/components/layout/Footer.tsx` — `"BoseUI"`, `"Rishabh Bose"`
- `src/components/layout/CommandPalette.tsx` — `"BoseUI v2"`, `"Rishabh Bose"`, `"@Theb0se/bose-ui"`
- `src/lib/blog.ts` (21) — `"BoseUI"`, `"Rishabh Bose"`
- `src/lib/motion.ts` (1), `src/lib/tokens.ts` (1), `src/types/component.ts` (1)
- `src/registry/ComponentDemoWrapper.tsx` (4)
- `scripts/component-new.ts` (1), `scripts/generate-seo.ts` (1), `scripts/seo-audit.ts` (1)

---

## Prioritized Fix Plan (Phase 2)

| Priority | Area | Key Changes | Est. Effort |
| --- | --- | --- | --- |
| **P0** | Crawl & Indexing | Deduplicate PascalCase/kebab-case routes (`308`), `src/app/robots.ts`, `src/app/sitemap.ts` (incl. 73 hooks), `noindex` `/r/*.json`, fix `/blocks` & `permanent: true` redirects, fix global canonical | 3–4h |
| **P1** | Config & Metadata | Create `src/config/site.ts`, centralize `buildMetadata()`, fix blog double-suffix + `og:image`, enforce 50–60 char titles & 130–155 char descriptions in CI | 3–4h |
| **P1** | Performance | Convert `/components` to Server Component (`CATALOG_INDEX`), lazy-load heavy previews, compress `boseui-logo.png` & `ai-agent.png`, add `manifest.ts` + dynamic OG images | 5–7h |
| **P1** | AEO Layer | AI crawler rules in `robots.ts`, split `/llms.txt` + `/llms-full.txt`, Markdown twins + `<link rel="alternate">`, `/about`, `/changelog`, `/rss.xml`, `/privacy`, `/terms` | 5–7h |
| **P2** | Schema & Content | `src/lib/schema.ts` (`Organization`, `WebSite`, `SoftwareSourceCode`, `TechArticle`, `BreadcrumbList`, `BlogPosting`), move `<aside>` outside `<main>`, add category hubs, add "When to use" / "When not to use" / FAQ / "Last updated" to templates | 6–10h |
| **P2** | Measurement & CI | Vercel Analytics copy/AI-referral events + build-time SEO/schema/link CI guardrails | 2–3h |

---

## Decisions Needed From You Before Phase 2

1. **AI Training Crawlers Policy:** Allow or disallow training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`) in `robots.txt`? *(My recommendation: allow AI search/citation bots `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, and decide whether to `Disallow: /` on training bots `GPTBot` / `ClaudeBot` / `Google-Extended`.)*
2. **GitHub Repository Canonical Casing:** Should `SITE_CONFIG` and `package.json` standardize on `https://github.com/Theb0se/BoseUI` or `https://github.com/Theb0se/bose-ui`?
3. **Brand Disambiguation:** Confirm you want all titles/descriptions/schema to frame the project as **"BoseUI — Open-Source React & Framer Motion UI Library"** to disambiguate from the Bose audio brand.
4. **Trust & Legal Pages (`/about`, `/privacy`, `/terms`):** Confirm the contact email/handle you want published on `/about` and `/privacy` (e.g., GitHub Issues + X/LinkedIn, or a specific email).
5. **Component & Hook Content Enrichment Scope:** For the 123 components and 73 hooks, do you want me to auto-draft "When to use", "When not to use", and 3–5 FAQs from each item's real code/props in Phase 2 (marked for your review), or start with the top ~30 featured items first?

**Audit complete. Waiting for your approval and answers to the 5 decisions above before starting Phase 2.**
