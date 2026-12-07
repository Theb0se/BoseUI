# BoseUI Release & Distribution Checklist

Run these steps in order for every release:

1. **Registry & SEO Sync**
   - Run `npm run build`, `npm run typecheck`, and `npm run test`.
   - Confirm `public/registry.json` has `0` `"content"` fields inside `files[]` and `npm run sync` reports `100/100 SEO Health Score`.
2. **README & Changelog**
   - Update component/hook counts in `README.md` if new items were added.
   - Add a dated release section in `src/app/changelog/page.tsx`.
3. **Sync GitHub Metadata**
   - Run `npm run sync:github` (dry run) and `npm run sync:github -- --apply` once `gh` CLI is authenticated.
4. **Announce & Cross-Post**
   - Wait at least 24 hours after deploying new blog tutorials to `https://boseui.site`.
   - Run `npm run crosspost -- devto <slug> --apply` and `npm run crosspost -- hashnode <slug>` for tutorial posts.
5. **Directory & Awesome-List Follow-Ups**
   - Check `submissions/shadcn-directory/STEPS.md` and `submissions/awesome/` PR status.
   - Log AI visibility checks in `docs/seo/ai-visibility.csv`.
