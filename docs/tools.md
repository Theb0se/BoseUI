# BoseUI Developer Tools Guide

All developer tools live under `/tools` and `/tools/[slug]` using the same monochrome design tokens, layout, navbar, and sidebar as Components and Hooks.

## Rules (Non-Negotiable)

1. **100% client-only execution**: Every tool runs exclusively in the browser using Web APIs (`crypto.subtle`, `crypto.getRandomValues`, `Intl`, `URL`, `TextEncoder`, `FileReader`, Web Workers). Never send user inputs, files, or tokens to any server or API route.
2. **Zero external dependencies for Tier 1 tools**: Do not add npm dependencies for standard parsing, hashing, UUIDs, encoding, or color math. If a future tool genuinely requires a parser/formatter library (for example YAML, SQL, or diff), lazy-load it via `next/dynamic` inside that tool's page bundle only, and list the package name in `dependencies` inside `src/tools-lib/registry.ts`.
3. **No persistence or tracking of user content**:
   - Never persist inputs automatically. The shared `ToolShell` keeps `Remember my input` **off by default** and supports `disablePersistence` + `disableInputShare` for sensitive tools (like `jwt-decoder` and `random-string-generator`).
   - Privacy-safe analytics (`trackToolEvent` in `src/lib/analytics.ts`) may emit only `tool_used`, `copy_output`, and `example_loaded` with `{ slug }`. Never log or transmit input, output, settings secrets, or tokens.
4. **Big-input & ReDoS safety**: Inputs over ~1 MB (`LARGE_INPUT_BYTE_LIMIT`) pause auto-run-on-keystroke and require an explicit Run trigger, and heavy CPU work (JSON formatting, Regex evaluation) runs inside a Web Worker with timeout protection where applicable.
5. **Honest copy**: State only what the tool actually does. Do not copy descriptions from other websites or invent ratings/claims.

---

## How to Add a New Tool (4 Steps)

### Step 1: Pure Logic & Unit Tests

Create `src/tools-lib/<slug>/logic.ts` and `src/tools-lib/<slug>/logic.test.ts`:

- `logic.ts` must be pure TypeScript with **no React and no DOM access** so it can run identically in Node/Vitest, Web Workers, and the browser.
- Export typed option and result interfaces, returning structured errors (including `line` and `column` where relevant) instead of throwing uncaught exceptions.
- `logic.test.ts` must test with Vitest (`npx vitest run src/tools-lib/<slug>/logic.test.ts`), covering:
  - Empty input
  - Invalid / malformed input
  - Unicode input (UTF-8 / emoji / multi-byte characters)
  - Very large input (> 1 MB where relevant)
  - Round-trip encoding/decoding for reversible tools

### Step 2: Client UI Component

Create `src/tools-lib/<slug>/tool.tsx` (`"use client"`):

- Wrap the workspace in `ToolShell` (`src/components/tools/ToolShell.tsx`), which provides:
  - Resizable two-pane layout (stacked on mobile)
  - Paste, Clear, Load example, Copy output, Download output, and optional Swap
  - 150ms debounced live execution + `Cmd/Ctrl+Enter` Run + `Cmd/Ctrl+Shift+C` Copy
  - Drag-and-drop local file reading (`acceptFileDrop`)
  - Opt-in `Remember my input` and opt-in settings-only `Copy link`
  - Character/byte/line/timing stats in Geist Mono
- Register the lazy loader in `src/tools-lib/tool-loader.tsx` using `next/dynamic(() => import("@/tools-lib/<slug>/tool"))` so other tool pages never bundle this tool's code.

### Step 3: Registry Entry

Add the tool's metadata object to `TOOLS_REGISTRY` in `src/tools-lib/registry.ts`:

- `slug`, `name`, `category` (one of the 7 `TOOL_CATEGORIES`), `tags`, `keywords`, `isNew`, `dependencies`
- `seoTitle` (primary keyword first, concise)
- `seoDescription` (130 to 155 characters)
- `shortDescription` (1–2 sentence plain answer describing what it does and when to use it)
- `howToUse` (3 concise steps)
- `examples` (2–3 one-click examples)
- `faq` (`{ q, a }[]`, rendered visibly on the page and emitted as `FAQPage` JSON-LD)

Because `/tools`, `/tools/[slug]`, `src/app/sitemap.ts`, `Sidebar.tsx`, and `CommandPalette.tsx` all read directly from `TOOLS_REGISTRY`, the new tool appears everywhere automatically.

### Step 4: Related Links & Cross-Linking

- Populate `related` with 3 to 6 complementary tool slugs in `src/tools-lib/registry.ts`.
- Optionally set `relatedResource` to link quietly to a matching BoseUI component, hook, or docs page (e.g., `use-debounce`, `file-drop-zone`, `animated-theme-toggler`).

---

## Page Template (`/tools/[slug]`)

`src/app/tools/[slug]/page.tsx` is a Server Component (`generateStaticParams` over `TOOLS_REGISTRY`):

1. **Metadata**: Unique title, 130–155 char description, canonical URL, and Open Graph image via `buildMetadata`.
2. **Structured Data**: `WebApplication` JSON-LD (only true properties: `name`, `description`, `applicationCategory: "DeveloperApplication"`, `operatingSystem: "Any"`, `offers` price `0`), `BreadcrumbList`, and `FAQPage` (matching the visible FAQ section).
3. **Page Flow**:
   - Breadcrumb + Prev/Next links
   - `<h1>` tool name + plain-English answer + `"Runs in your browser. Nothing is uploaded."`
   - Client-side tool workspace (`<ToolRenderer slug={tool.slug} />`)
   - `How to use` (3 steps)
   - `Examples` (one-click load into workspace)
   - `Frequently Asked Questions`
   - `Related tools` (3–6 links) + quiet link to matching BoseUI component/hook/docs
