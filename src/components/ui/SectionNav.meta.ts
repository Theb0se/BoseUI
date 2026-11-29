import type { PulseComponentMeta } from "../../types/component";

export const SectionNavMeta: PulseComponentMeta = {
  title: "Section Nav",
  description:
    "A fixed vertical section-indicator navigation with IntersectionObserver scroll spy, shared-layout spring indicator, staggered pill label reveals, and subtle dock-style cursor magnification.",
  tagline: "Fixed vertical section-indicator nav with scroll spy, layoutId spring dash, and staggered pill labels.",
  category: "Navigation",
  badges: ["New", "Navigation", "Scroll Spy", "Spring Physics", "A11y Ready"],
  createdAt: "2026-11-29",
  featured: true,
  keywords: [
    "section nav",
    "scroll spy",
    "table of contents",
    "vertical nav",
    "dot nav",
    "dash nav",
    "framer motion",
    "intersection observer",
  ],
  features: [
    "Idle dash indicator with longer accent dash for the active section via Framer Motion layoutId.",
    "Staggered pill label reveal on nav hover or keyboard focus-within with blur and slide transitions.",
    "Subtle vertical dock-style pointer magnification using useMotionValue and useSpring.",
    "IntersectionObserver scroll spy that picks the section closest to the top offset.",
    "Smooth offset-aware scrolling with optional URL hash syncing via history.replaceState.",
    "Supports both left and right viewport positioning and dark mode.",
  ],
  accessibility: [
    "Rendered as <nav aria-label='Page sections'> with semantic <ul>, <li>, and <a href='#id'> links.",
    "Sets aria-current='true' on the active section link.",
    "Expands all labels on keyboard focus-within with high-contrast focus-visible rings.",
    "Respects prefers-reduced-motion by disabling springs, blur, and magnification.",
  ],
  props: [
    {
      name: "sections",
      type: "Section[]",
      required: true,
      description: "Array of { name, id } section definitions to track and scroll to.",
    },
    {
      name: "position",
      type: '"left" | "right"',
      default: '"right"',
      description: "Which side of the screen the nav sits on and which direction labels expand.",
    },
    {
      name: "offset",
      type: "number",
      default: "96",
      description: "Pixel offset from top when smooth-scrolling to a section (for sticky headers).",
    },
    {
      name: "updateHash",
      type: "boolean",
      default: "true",
      description: "Updates the URL hash via history.replaceState without jumping.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind classes applied to the fixed <nav> container.",
    },
  ],
  usageCode: `import { SectionNav } from "@/components/ui/SectionNav";

const SECTIONS = [
  { name: "Home", id: "home" },
  { name: "About", id: "about" },
  { name: "Features", id: "features" },
  { name: "Pricing", id: "pricing" },
  { name: "Reviews", id: "reviews" },
  { name: "FAQ", id: "faq" },
];

export function LandingPage() {
  return (
    <div className="relative">
      <SectionNav sections={SECTIONS} position="right" offset={96} />

      <main className="space-y-24">
        {SECTIONS.map((s) => (
          <section
            key={s.id}
            id={s.id}
            className="flex min-h-[70vh] items-center justify-center rounded-3xl border border-stone-200 bg-stone-50 p-12 dark:border-stone-800 dark:bg-stone-900"
          >
            <h2 className="text-3xl font-bold text-stone-900 dark:text-stone-100">
              {s.name}
            </h2>
          </section>
        ))}
      </main>
    </div>
  );
}`,
};

export default SectionNavMeta;
