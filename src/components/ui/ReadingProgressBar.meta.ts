import type { PulseComponentMeta } from "../../types/component";

export const ReadingProgressBarMeta: PulseComponentMeta = {
  title: "Reading Progress Bar",
  description:
    "Compositor-only scroll progress bar driven by useScroll and useSpring, supporting both full-page fixed mode and contained scroll panels.",
  tagline: "Sticky scroll progress indicator powered by useScroll and useSpring.",
  category: "Navigation",
  badges: ["New", "Docs UI", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["reading progress bar react", "scroll progress framer motion", "blog progress bar"],
  features: [
    "Animates GPU-friendly scaleX from transformOrigin left.",
    "Supports contained preview mode or fixed viewport-top mode.",
  ],
  accessibility: ["Marked aria-hidden='true' and disables spring lag under prefers-reduced-motion."],
  props: [
    { name: "contained", type: "boolean", default: "true", description: "Track a preview box vs full page scroll." },
    { name: "colorClassName", type: "string", default: '"bg-rose-500"', description: "Tailwind fill color class." },
  ],
  usageCode: `import { ReadingProgressBar } from "@/components/ui/reading-progress-bar";

export function ArticleLayout() {
  return <ReadingProgressBar contained={false} />;
}`,
};

export default ReadingProgressBarMeta;
