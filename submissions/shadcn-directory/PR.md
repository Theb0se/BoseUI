# Official shadcn/ui Registry Directory PR Draft

## PR Title
```text
feat(registry): add @boseui to registry directory
```

## Description Variants (Factual, No Hype)
- **Short (78 chars):** `123 copy-paste React components with Framer Motion spring physics & Tailwind.`
- **Standard (117 chars, used in `entry.json`):** `123 open-source React components with tunable spring physics built with Framer Motion, Tailwind CSS, and TypeScript.`
- **Detailed (148 chars):** `Open-source React UI registry offering 123 Framer Motion & Tailwind CSS components with live spring physics controls and strict TypeScript props.`

## PR Body

```markdown
### Registry Submission: `@boseui`

- **Namespace:** `@boseui`
- **Homepage:** https://boseui.site
- **Registry Index:** https://boseui.site/r/registry.json
- **Item Endpoint:** `https://boseui.site/r/{name}.json`
- **Source Repository:** https://github.com/Theb0se/BoseUI (MIT License)

#### What the registry contains
- 123 open-source React + TypeScript + Tailwind CSS UI primitives (`registry:ui`) across Buttons, Cards, Navigation, Motion, Inputs, Overlays, Text, Backgrounds, and Gallery.
- Uses `registryDependencies: ["utils"]` (no `lib/utils.ts` overwrite) and per-component npm dependencies (`framer-motion`, `lucide-react`, `clsx`, `tailwind-merge`).

#### How to test
```bash
npx shadcn@latest add @boseui/magnetic-button
npx shadcn@latest add @boseui/git-hub-contribution-graph
```

#### Checklist
- [x] Open source under MIT License (`LICENSE` in repo root)
- [x] Publicly accessible without authentication
- [x] Valid `https://ui.shadcn.com/schema/registry.json` index at `/r/registry.json` and `/registry.json`
- [x] Flat registry structure with no `content` property inside `registry.json` `files[]`
- [x] Validated locally with `npm run sync` (123/123 items) and `npx shadcn@latest add` in a clean Next.js project
```
