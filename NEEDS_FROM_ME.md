# Decisions, Secrets & Manual Tasks Required From You

## 1. Secrets & Environment Variables (see `.env.example`)
- `DEVTO_API_KEY`: Create at https://dev.to/settings/extensions → **Generate API Key** (needed for `npm run crosspost -- devto <slug> --apply`).
- `GITHUB_SYNC_TOKEN` (optional, for `.github/workflows/sync-github.yml`): Create a fine-grained GitHub PAT scoped to `Theb0se/BoseUI` with **Repository permissions → Administration: Read and write** (and **Metadata: Read-only**). Add it as a GitHub Actions repository secret before enabling push triggers.
- `HASHNODE_TOKEN` / `HASHNODE_PUBLICATION_ID`: Not needed unless you upgrade to Hashnode Pro (\$5/mo); `npm run crosspost -- hashnode <slug>` exports ready-to-paste Markdown + checklist for free manual posting.

## 2. Local Tooling
- Install GitHub CLI (`winget install GitHub.cli`) and run `gh auth login` to use `npm run sync:github` and `gh pr create` locally.

## 3. Manual Pull Requests & Submissions (Ready in `submissions/`)
- **Official shadcn Directory (`shadcn-ui/ui`):** Follow `submissions/shadcn-directory/STEPS.md` (`pnpm validate:registries` + `gh pr create`).
- **Awesome shadcn/ui:** Submit via https://awesomeshadcn.dev or PR using `submissions/awesome/awesome-shadcn-ui/PR.md`.
- **Awesome React Components:** Find 1 abandoned entry to remove (required "One-In, One-Out" policy) and open PR using `submissions/awesome/awesome-react-components/PR.md`.

## 4. Content & Repo Hygiene Decisions
- **Hooks in `/r/*.json`:** Confirm if you want the 73 hooks emitted as `registry:hook` JSONs in `public/r/` so `@boseui/use-debounce` installs via `shadcn add`.
- **Blog tutorials:** Expand the top 3 blog posts (`future-of-frontend-development-kinetic-ui`, `react-server-components-guide`, `mastering-framer-motion-layoutid`) into full technical tutorials before cross-posting; skip the 17 short stub posts.
- **Add `.github/ISSUE_TEMPLATE/`** and a **demo GIF** to `README.md` if desired.
- **Search Console & Bing Webmaster:** Verify `https://boseui.site` and submit `https://boseui.site/sitemap.xml`.
