# BoseUI Distribution Readiness Audit (Phase 0)

**Status:** Read-only audit complete. **NO-GO for immediate official shadcn directory PR** until the registry index (`content` property in `registry.json`), CORS headers, `LICENSE` file, and README count/links are fixed.

---

## Official Documentation Findings & Prompt Check

1. **Official `shadcn-ui/ui` Directory (`apps/v4/registry/directory.json`)**:
   - Validated via `pnpm validate:registries` in `shadcn-ui/ui`.
   - Requires a **flat** registry (index + item JSONs at registry root), `$schema: "https://ui.shadcn.com/schema/registry.json"`, and **explicitly forbids `"content"` inside any `files[]` array in the `registry.json` index**.
2. **Hashnode GraphQL API (2026)**:
   - **Confirmed paid-only**: Hashnode moved GraphQL API access (reads and writes) behind **Hashnode Pro ($5/month or $50/year)**. Per your instructions, Phase 3 will **not** automate Hashnode API calls; instead, it will generate ready-to-paste Markdown + a manual checklist with `originalArticleURL` steps.
3. **GitHub CLI (`gh`)**:
   - `gh` is **not installed** in the local environment (`gh: command not found`). Phase 2's `scripts/sync-github.ts` can still be built and unit-tested, or run in CI / after `gh` CLI installation (`winget install GitHub.cli`).

---

## 1. Registry Audit (`/r/registry.json` & `/r/{name}.json`)

| Check | Result | Details |
| --- | --- | --- |
| Registry schema & item count | **123 items** | `$schema: "https://ui.shadcn.com/schema/registry.json"`, `123` `/r/*.json` files valid (`name`, `type`, `files`) |
| Flat structure | **Partial Pass** | `/r/registry.json` works via Next.js `rewrites()` -> `/registry.json` (`200 OK`), not a physical file in `public/r/` |
| **`registry.json` has NO `"content"` in `files[]`** | **FAIL (Blocker)** | **All 123 items** in `public/registry.json` include `"content"` inside `files[]` (`1.53 MB` file). Official `pnpm validate:registries` rejects this. |
| `registryDependencies` resolution | **Pass** | Only `"utils"` is used across items (`missingRegDeps: []`). |
| `Content-Type` header | **Pass** | `application/json; charset=UTF-8` on `/r/registry.json` and `/r/magnetic-button.json`. |
| **CORS headers (`Access-Control-Allow-Origin`)** | **FAIL (Missing)** | No `Access-Control-Allow-Origin: *` header on `/r/*.json` or `/registry.json`. Browser-based directory/playground tools need CORS enabled. |
| Namespace in `registry.json` | **Mismatch** | `public/registry.json` has `"name": "bose-ui"`, while `src/config/site.ts` has `namespace: "boseui"` (`@boseui`). |
| Hooks in `/r/*.json` | **Missing (0 / 73)** | None of the 73 hooks in `src/hooks-lib/registry.ts` are emitted to `public/r/*.json`. |

---

## 2. Temporary Next.js Install Test (`npx shadcn@latest add`)

Tested in a clean temporary Next.js project (`$env:TEMP\boseui-install-test`) with `tsconfig.json` and `components.json` configured with `"registries": { "@boseui": "http://127.0.0.1:3099/r/{name}.json" }`:

| Sample Item | Full-URL Form (`http://.../r/{name}.json`) | Namespaced Form (`@boseui/{name}`) | Notes |
| --- | --- | --- | --- |
| **Component:** `magnetic-button` | **PASS** — created `components\ui\magnetic-button.tsx`, resolved `utils` | **PASS** — resolved `@boseui/magnetic-button` cleanly | Ready |
| **Chart / Data-Viz:** `git-hub-contribution-graph` | **PASS** — created `components\ui\git-hub-contribution-graph.tsx` | **PASS** — resolved `@boseui/git-hub-contribution-graph` | Note: slug has `git-hub-` hyphenation from `GitHubContributionGraph` |
| **Hook:** `use-debounce` | **FAIL (404)** — `use-debounce.json` not found | **FAIL (404)** — `@boseui/use-debounce` not found | Hooks are not yet generated into `public/r/*.json` |

---

## 3. Repository Hygiene

| Item | Status | Finding |
| --- | --- | --- |
| `README.md` | **Needs Update** | Has install, badges, logo, `OG.png` preview, and feature table, **but** still says `116 Components` (actual: `123`), links to `Theb0se/bose-ui/issues` (old casing), and lacks an animated demo GIF. |
| `LICENSE` | **MISSING (Blocker)** | No `LICENSE` file in repo root, even though `README.md` and `package.json` declare MIT. |
| `CONTRIBUTING.md` | **Present** | Exists at repo root. |
| `.github/ISSUE_TEMPLATE` | **MISSING** | `.github/` has workflows (`ci.yml`, `registry-auto-sync.yml`, `release.yml`) and `dependabot.yml`, but no bug/feature issue templates. |
| `.env.example` | **MISSING** | Needs entries for `DEVTO_API_KEY`, `HASHNODE_TOKEN`, `HASHNODE_PUBLICATION_ID`, and GitHub sync PAT note. |
| GitHub Metadata (`description`, `topics`, `homepage`) | **Unverified locally** | `gh` CLI is not installed locally (`gh: command not found`), so live repo settings could not be queried. |

---

## 4. Item Count & Quality

- **UI Components (`src/components/ui/`):** **123 / 123** are production-ready with live demos, source code, props tables (`props > 0`), `usageCode`, `features`, and `accessibility` notes (`0` missing).
- **Hooks (`src/hooks-lib/`):** **73 / 73** have live demos, params/returns API tables, examples, and notes (`0` missing), **but 0 / 73** have `/r/*.json` registry manifests.
- **Recommendation:** All 123 UI components are ready for the directory; decide whether to include the 73 hooks in `/r/*.json` (as `registry:hook`) before submitting so `@boseui/use-debounce` works out of the box.

---

## 5. Blog Readiness (`src/lib/blog.ts`)

- **Total posts:** 20 HTML-formatted posts in `src/lib/blog.ts`.
- **Available fields:** `slug`, `title`, `description`, `date`, `author`, `keywords`, `content` (HTML, not Markdown). Missing dedicated `tags` and `category` fields (`keywords` can map to tags).
- **Image/link paths:** `0` relative `src`/`href` assets inside post bodies.
- **Word count & cross-post suitability:**
  - **17 / 20 posts are 23–53 words** (placeholder stubs — **skip** for cross-posting).
  - **3 / 20 posts are 110–216 words**:
    1. `future-of-frontend-development-kinetic-ui` (216 words)
    2. `react-server-components-guide` (131 words)
    3. `mastering-framer-motion-layoutid` (110 words)
  - **Recommendation:** Expand those top 3 posts into full technical tutorials (with code examples) before cross-posting to dev.to / Hashnode; skip the 17 stub posts.

---

## 6. Namespace Risk & Hardcoded References

- **Namespace Risk:** `@boseui` will be baked into every user's `components.json` and CLI command once `directory.json` is merged. Confirm `@boseui` (and `public/registry.json` `name: "boseui"` vs `"bose-ui"`) is final before opening the official directory PR.
- **Remaining Hardcoded Brand/Domain Strings Outside `src/config/site.ts`**:
  - `src/registry/generated-catalog.tsx` (151 — generated from `.meta.ts` usage examples)
  - `src/registry/ComponentDemoWrapper.tsx` (3)
  - `src/app/layout.tsx` (1 — `"Bose UI"` alternate keyword)
  - `src/app/not-found.tsx` (1), `src/lib/blog.ts` (1), `src/lib/motion.ts` (1), `src/lib/seo.ts` (1 — regex cleanup), `src/lib/tokens.ts` (1), `src/types/component.ts` (1), `src/lib/utils.test.ts` (2)
  - `scripts/component-new.ts` (1), `scripts/generate-registry.ts` (1 — `"bose-ui"`), `scripts/seo-audit.ts` (1)

---

## Go / No-Go Checklist

| Item | Status | Action Needed Before / In Phase 1 |
| --- | --- | --- |
| Strip `"content"` from `public/registry.json` `files[]` | **NO-GO (Blocker)** | Update `scripts/generate-registry.ts` so `registry.json` index omits `content` (while `/r/{name}.json` keeps `content`) |
| Add CORS headers (`Access-Control-Allow-Origin: *`) on `/r/*` & `/registry.json` | **NO-GO** | Add to `next.config.mjs` `headers()` |
| Add `LICENSE` (MIT) & update `README.md` (`123` count, repo URL) | **NO-GO** | Add `LICENSE` file and fix `README.md` |
| Standardize `registry.json` `"name"` (`"boseui"` vs `"bose-ui"`) | **Decision** | Confirm final namespace `@boseui` |
| Emit `/r/{hook}.json` for the 73 hooks? | **Decision** | Optional: add hooks to `generate-registry.ts` so `@boseui/use-debounce` installs via CLI |
| Install `gh` CLI (if you want automated GitHub metadata sync / PRs) | **Manual** | `winget install GitHub.cli` + `gh auth login` |

**Phase 0 complete. Waiting for your approval and decisions on namespace (`@boseui`) and whether to emit `/r/*.json` for the 73 hooks before starting Phase 1.**
