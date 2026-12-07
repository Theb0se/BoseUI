<div align="center">

<img src="public/boseui-logo.png" width="64" height="64" alt="BoseUI Logo" />

# BoseUI

### Kinetic React Components & Zero-Dependency Hooks Built to Make Interfaces Feel Alive

[![Next.js](https://img.shields.io/badge/Next.js-14.2_App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7_Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.15-000000?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![shadcn/ui compatible](https://img.shields.io/badge/shadcn%2Fui-Registry_Compatible-18181B?style=for-the-badge&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](LICENSE)

<br />

**[Explore Live Site →](https://boseui.site)** &nbsp;·&nbsp; **[123 Components →](https://boseui.site/components)** &nbsp;·&nbsp; **[73 React Hooks →](https://boseui.site/hooks)** &nbsp;·&nbsp; **[Docs & CLI →](https://boseui.site/docs)** &nbsp;·&nbsp; **[Report Bug](https://github.com/Theb0se/BoseUI/issues)**

<br />

<a href="https://boseui.site">
  <img src="public/OG.png" width="840" alt="BoseUI — Kinetic React Components & Hooks" />
</a>

</div>

---

## ✨ Why BoseUI?

**BoseUI** is an open-source, motion-first UI library and hooks collection for modern React & Next.js applications. Every primitive is crafted for tactile feedback, spring physics, and production accessibility—with zero npm package lock-in.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>⚡ 123 UI Primitives</h3>
      <p>Buttons, cards, docks, menus, text effects, loaders, inputs, and 60fps WebGL / Canvas simulations—each with interactive previews, props tables, and <code>prefers-reduced-motion</code> support.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🪝 73 Zero-Dependency Hooks</h3>
      <p>SSR-safe, strictly typed React hooks across Timing, State, DOM &amp; Events, Data &amp; Async, and Browser Sensors—complete with live demos, API tables, and edge-case notes.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📦 Native shadcn Registry</h3>
      <p>Install any component directly into your codebase via <code>npx shadcn@latest add</code> or copy-paste the source. Only the peer dependencies that component uses are installed.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🤖 AI &amp; SEO Ready</h3>
      <p>Automated registry validation, canonical <code>sitemap.xml</code>, <code>robots.txt</code>, and <code>llms.txt</code> context index verified to a <strong>100/100 SEO Health Score</strong>.</p>
    </td>
  </tr>
</table>

---

## 🚀 Quick Install via `shadcn` CLI

Add any BoseUI primitive directly into your project's `@/components/ui` directory:

```bash
# Navigation & Scroll Spy
npx shadcn@latest add "https://boseui.site/r/section-nav.json"
npx shadcn@latest add "https://boseui.site/r/elastic-dock.json"
npx shadcn@latest add "https://boseui.site/r/command-menu.json"

# Motion, Loaders & Buttons
npx shadcn@latest add "https://boseui.site/r/loader.json"
npx shadcn@latest add "https://boseui.site/r/expanding-arrow-button.json"
npx shadcn@latest add "https://boseui.site/r/magnetic-button.json"

# Cards, Layout & Text
npx shadcn@latest add "https://boseui.site/r/spotlight-card.json"
npx shadcn@latest add "https://boseui.site/r/split-pane.json"
npx shadcn@latest add "https://boseui.site/r/text-hover-lens.json"

# WebGL & Canvas Backgrounds
npx shadcn@latest add "https://boseui.site/r/black-hole.json"
npx shadcn@latest add "https://boseui.site/r/ocean-waves.json"
```

---

## 🎨 Component Showcase (`123` Primitives)

| Category | Highlights |
| :--- | :--- |
| **Buttons** | `MagneticButton`, `ExpandingArrowButton`, `RippleBurstButton`, `HoldToConfirmButton`, `KineticSwipeButton`, `SplitButton` |
| **Cards & Bentos** | `SpotlightCard`, `TiltCreditCard3D`, `ExpandableBentoCard`, `HolographicFlipCard`, `PeelRevealCard`, `SplitPane` |
| **Navigation & Docks** | `SectionNav`, `ElasticDock`, `GlideDock`, `CommandMenu`, `MegaMenu`, `AnnouncementBanner`, `Navbar`, `Sidebar` |
| **Motion & Loaders** | `Loader` *(17 variants: Dither, Morph, Metaballs, Helix, Newton, ASCII)*, `CursorFollower`, `ToastStack`, `DynamicIslandToast` |
| **Inputs & Forms** | `SpringPinInput`, `ScrubbableNumberInput`, `ElasticTagInput`, `GooeyInput`, `MultiSelectTagInput`, `FileDropZone` |
| **Typography & Text** | `TextHoverLens`, `SplitFlapText`, `CipherScrambleText`, `VariableProximityText`, `ChromaticAberrationGlitchText` |
| **Backgrounds & Canvas** | `BlackHole`, `OceanWaves`, `UnderwaterCaustics`, `SolarFlare`, `StarryNight`, `ParticleNetwork`, `FlickeringGrid` |

---

## 🪝 React Hooks Library (`73` Zero-Dependency Hooks)

Every hook in `src/hooks-lib/hooks/` uses **only React**, guards against SSR (`window` / `document` / `localStorage` / `navigator`), cleans up listeners/timers/observers on unmount, and avoids stale closures via refs.

| Category | Included Hooks |
| :--- | :--- |
| **Timing & Timers** | `useDebounce`, `useDebouncedCallback`, `useThrottle`, `useThrottledCallback`, `useInterval`, `useTimeout`, `useCountdown`, `useStopwatch`, `useIdle`, `useRafState` |
| **State & Storage** | `useLocalStorage`, `useSessionStorage`, `useCounter`, `useUndoRedo`, `useStateHistory`, `useMap`, `useSet`, `useList`, `useToggle`, `usePrevious`, `useDisclosure`, `useDeferredValue` |
| **DOM & Events** | `useMediaQuery`, `useBreakpoint`, `useClickOutside`, `useEventListener`, `useIntersectionObserver`, `useInView`, `useResizeObserver`, `useMutationObserver`, `useElementSize`, `useHover`, `useFocusWithin`, `useFocusTrap`, `useScrollPosition`, `useScrollLock`, `useScrollDirection`, `useLockBodyScroll`, `useKeyPress`, `useHotkeys`, `useFullscreen`, `useTextSelection`, `useLongPress`, `useSwipe`, `useMousePosition`, `useWindowSize` |
| **Data & Async** | `useFetch`, `useAsync`, `useMutation`, `useInfiniteScroll`, `usePagination`, `usePolling`, `useOptimistic`, `useWebSocket`, `useEventSource`, `useSearch`, `useQueue` |
| **Browser & Utilities** | `useCopyToClipboard`, `useClipboard`, `useCookie`, `useQueryState`, `useOnlineStatus`, `usePageVisibility`, `useDocumentTitle`, `useFavicon`, `useGeolocation`, `useBattery`, `useNetworkStatus`, `useOrientation`, `usePreferredColorScheme`, `usePrefersReducedMotion`, `useSpeechRecognition`, `useSpeechSynthesis` |

---

## 🏗️ Project Structure

```text
boseui/
├── public/
│   ├── r/                           # Auto-generated shadcn JSON manifests (116 components)
│   ├── registry.json                # Machine-readable component registry index
│   ├── sitemap.xml                  # Canonical sitemap (100/100 SEO score)
│   └── llms.txt                     # Context index for AI coding assistants
├── src/
│   ├── app/
│   │   ├── components/              # Component directory & /components/[slug] pages
│   │   ├── hooks/                   # Hooks directory & /hooks/[slug] pages
│   │   ├── blocks/                  # Pre-built full-section application blocks
│   │   └── docs/                    # Documentation & CLI guide
│   ├── components/
│   │   ├── ui/                      # 116 UI primitives (.tsx + companion .meta.ts)
│   │   ├── blocks/                  # Composite section blocks
│   │   ├── docs/                    # CodeViewer, InstallTabs, PropsTable, ComponentPreviewStage
│   │   └── layout/                  # Navbar, Sidebar, Footer, CommandPalette (⌘K)
│   ├── hooks-lib/
│   │   ├── hooks/                   # 73 zero-dependency React hooks
│   │   ├── demos/                   # 73 interactive hook demos
│   │   ├── registry.ts              # Single source of truth for hooks metadata & API tables
│   │   └── types.ts                 # HookMeta, HookCategory, Param/Return contracts
│   ├── registry/
│   │   ├── ComponentDemoWrapper.tsx # Interactive demo bindings
│   │   ├── generated-catalog.tsx    # Auto-generated component catalog
│   │   └── generated-demos.tsx      # Auto-generated demo map
│   └── lib/
│       └── utils.ts                 # cn(), copyToClipboard(), SITE_CONFIG
└── scripts/
    ├── component-new.ts             # Component scaffolding CLI
    ├── generate-registry.ts         # Registry & dependency analyzer
    ├── generate-seo.ts              # Sitemap, robots.txt, and llms.txt generator
    ├── validate-registry.ts         # Contract & schema validator
    └── seo-audit.ts                 # 100-point SEO health check
```

---

## 🛠️ Local Development

### Prerequisites

- **Node.js** `18.17+` (Node `20+` recommended)
- **npm**, **pnpm**, or **bun**

### Setup

```bash
git clone https://github.com/Theb0se/bose-ui.git
cd bose-ui
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 NPM Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server with HMR |
| `npm run build` | Syncs registry/SEO artifacts and creates a production Next.js build |
| `npm run typecheck` | Runs strict TypeScript verification (`tsc --noEmit`) |
| `npm run lint` | Runs Next.js ESLint checks |
| `npm test` | Runs Vitest unit, registry, sidebar, and component smoke tests |
| `npm run sync` | Regenerates `public/r/*.json`, SEO files, and validates all component pairs |
| `npm run component:new <Name>` | Scaffolds a new UI primitive + `.meta.ts` companion and syncs |

---

## 🪄 Extending BoseUI

<details>
<summary><strong>Add a New UI Component</strong></summary>

```bash
npm run component:new MagneticToggle
```

1. Implement the component in `src/components/ui/MagneticToggle.tsx`.
2. Document props, category, and usage in `src/components/ui/MagneticToggle.meta.ts`.
3. Add a preview case in `src/registry/ComponentDemoWrapper.tsx`.
4. Run `npm run sync` to generate `public/r/magnetic-toggle.json` and update SEO artifacts.

</details>

<details>
<summary><strong>Add a New React Hook</strong></summary>

1. Create `src/hooks-lib/hooks/use-example.ts` (`"use client"`, zero external deps, SSR-safe, JSDoc).
2. Create an interactive demo in `src/hooks-lib/demos/use-example.demo.tsx` and register it in `src/hooks-lib/demos/index.tsx`.
3. Append its `HookMeta` entry to `HOOKS_REGISTRY` in `src/hooks-lib/registry.ts`.

</details>

---

## 🤝 Contributing & License

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on code style, accessibility standards, and pull requests.

BoseUI is open-source software licensed under the [MIT License](LICENSE).

<br />

<div align="center">

Crafted with care by **[Rishabh Bose](https://theb0se.vercel.app/)**

[Website](https://boseui.site) · [GitHub](https://github.com/Theb0se) · [LinkedIn](https://www.linkedin.com/in/rishabhbose3107/) · [X (Twitter)](https://x.com/RishabhBose31)

</div>
