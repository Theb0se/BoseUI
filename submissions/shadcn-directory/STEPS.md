# Steps to Submit `@boseui` to `shadcn-ui/ui`

1. **Fork & clone `shadcn-ui/ui`**
   ```bash
   gh repo fork shadcn-ui/ui --clone
   cd ui
   git checkout -b feat/add-boseui-registry
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Edit `apps/v4/registry/directory.json`**
   Insert the JSON object from `submissions/shadcn-directory/entry.json` in **alphabetical order** by `"name"` (`@boseui` goes after `@b...` entries before `@bu...` / `@c...`).

4. **Run the official validation script**
   ```bash
   pnpm validate:registries
   ```

5. **Commit, push, and open the PR**
   ```bash
   git add apps/v4/registry/directory.json
   git commit -m "feat(registry): add @boseui to registry directory"
   git push -u origin feat/add-boseui-registry
   gh pr create --title "feat(registry): add @boseui to registry directory" --body-file ../boseui/submissions/shadcn-directory/PR.md
   ```
