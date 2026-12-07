# Cross-Posting Guide (dev.to & Hashnode)

## 1. Which Posts to Cross-Post
- **Cross-post:** Deep technical tutorials with real code, architecture decisions, or performance benchmarks (e.g., expanded versions of `future-of-frontend-development-kinetic-ui`, `react-server-components-guide`, `mastering-framer-motion-layoutid`).
- **Skip:** Short announcements, release promos, and any stub posts under ~400 words.

## 2. The 24-Hour Canonical Delay Rule
Always publish on `https://boseui.site/blog/<slug>` **at least 24 hours before** cross-posting to dev.to or Hashnode (and confirm Google Search Console / live HTTP 200 first). The `runPreflight` check enforces this minimum age by default.

## 3. Running the CLI
- List candidates & status:
  ```bash
  npm run crosspost -- list
  ```
- Export prepared Markdown locally (`crosspost/out/<slug>.md`, no network):
  ```bash
  npm run crosspost -- prepare <slug>
  ```
- Dry-run dev.to (Forem API v1):
  ```bash
  npm run crosspost -- devto <slug>
  ```
- Publish draft to dev.to (requires `DEVTO_API_KEY` from https://dev.to/settings/extensions):
  ```bash
  DEVTO_API_KEY=... npm run crosspost -- devto <slug> --apply
  ```
  *(Pass `--publish` to publish live instead of draft, and `--update` to update an already-tracked post via `PUT`.)*
- Generate Hashnode manual package (`crosspost/out/<slug>.hashnode.md`):
  ```bash
  npm run crosspost -- hashnode <slug>
  ```
  *(Hashnode's GraphQL API requires Hashnode Pro at \$5/mo, so Hashnode exports a ready-to-paste Markdown file and checklist to set **Original article URL** to `https://boseui.site/blog/<slug>` manually.)*

## 4. Updating Existing Posts
When you edit an article in `src/lib/blog.ts`, run `npm run crosspost -- devto <slug> --apply --update` (uses `PUT /api/articles/{id}` via `crosspost/state.json`), and paste the updated Markdown from `crosspost/out/<slug>.hashnode.md` into Hashnode.

## 5. Verifying Canonical Attribution in Google Search Console
A `rel="canonical"` tag (from `canonical_url` / `Original article URL`) is a **strong hint** to search engines, not a strict directive. After 2–3 weeks:
1. Open **Google Search Console → URL Inspection** for `https://boseui.site/blog/<slug>`.
2. Confirm **"Google-selected canonical"** matches your `boseui.site` URL.
3. Search `site:boseui.site "<post title>"` and `"<post title>"` to verify your primary domain outranks or is chosen as canonical over syndication copies.
