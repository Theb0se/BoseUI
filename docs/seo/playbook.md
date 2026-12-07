# BoseUI Ongoing SEO & AEO Playbook

## 1. New Component or Hook Checklist
Before merging any new component (`src/components/ui/<Name>.tsx` + `.meta.ts`) or hook (`src/hooks-lib/hooks/<slug>.ts` + `registry.ts`):
- [ ] **Target Query**: Add one unique primary query to `docs/seo/keyword-map.md` (no cannibalization).
- [ ] **Title & Description**: Ensure `meta.title` produces a `<= 60` char `<title>` and `meta.description` is `130–155` chars, answer-first.
- [ ] **Live Demo & Copy-Paste Code**: Verify `ComponentPreviewStage` (or `HookDemoRenderer`) renders cleanly on desktop & 390px mobile.
- [ ] **API Table**: Document every prop/parameter/return value with types, defaults, and descriptions.
- [ ] **Accessibility & Guidance**: Include keyboard/reduced-motion notes; verify "When to use" and "When not to use" render accurately.
- [ ] **FAQ & Schema**: Verify `SoftwareSourceCode`, `BreadcrumbList`, and `FAQPage` JSON-LD are valid.
- [ ] **Internal Links**: Confirm category hub (`/components/category/...` or `/hooks/category/...`), related items, and prev/next links work.
- [ ] **Sync & Guardrails**: Run `npm run build && npm run typecheck && npm run test` so `sitemap.ts`, `llms.txt`, `llms-full.txt`, `.md` twins, and `/r/*.json` stay in sync.

## 2. Monthly Routine
1. **Google Search Console & Bing Webmaster**:
   - Check indexing coverage, canonical warnings, and top rising queries.
   - Inspect any newly added URLs and confirm `sitemap.xml` processed cleanly.
2. **AI Visibility Spot Check**:
   - Run the 20 queries in `docs/seo/ai-visibility.csv` across ChatGPT, Perplexity, and Google, and log citations & positions.
3. **Broken-Link & Crawl Scan**:
   - Run the local crawl script against `next start` to verify `200` on canonicals, `308` on legacy/PascalCase aliases, `noindex` on `/r/*.json`, and zero `404`/`5xx` internal links.
4. **Refresh Oldest Pages**:
   - Pick the 5 oldest component/hook/blog pages, verify code compatibility with current React/Next.js/Framer Motion, and update `createdAt` / `dateModified`.

## 3. Off-Site Distribution Checklist
- Submit/update BoseUI in shadcn community registry directories and `awesome-shadcn-ui` / `awesome-react-components`.
- Keep GitHub repository description, topics (`react`, `framer-motion`, `tailwindcss`, `shadcn-ui`, `typescript`, `react-hooks`), and homepage (`https://boseui.site`) synced with `src/config/site.ts`.
- Cross-post deep-dive tutorials on dev.to and Hashnode with `canonical_url` pointing back to `https://boseui.site/blog/<slug>`.
