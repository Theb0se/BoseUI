import type { PulseComponentMeta } from "../../types/component";

export const AnimatedEmptyStateMeta: PulseComponentMeta = {
  title: "Animated Empty State",
  description:
    "Restrained empty state panel with a spring-revealed icon tile, concise guidance copy, and a clear primary action.",
  tagline: "Clean empty state layout with subtle icon entrance and action button.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["empty state react", "tailwind empty state", "dashboard empty state"],
  features: [
    "Subtle spring icon entrance that honors prefers-reduced-motion.",
    "Clear visual hierarchy with balanced copy measure and single primary action.",
  ],
  accessibility: ["Optical padding and visible keyboard focus ring on the CTA."],
  props: [
    { name: "title", type: "string", default: '"No projects yet"', description: "Heading text." },
    { name: "description", type: "string", description: "Short supporting guidance." },
    { name: "actionLabel", type: "string", default: '"New project"', description: "CTA button label." },
    { name: "onAction", type: "() => void", description: "CTA click handler." },
    { name: "icon", type: "ReactNode", description: "Custom icon node." },
  ],
  usageCode: `import { AnimatedEmptyState } from "@/components/ui/animated-empty-state";

export function EmptyProjects() {
  return <AnimatedEmptyState onAction={() => console.log("create")} />;
}`,
};

export default AnimatedEmptyStateMeta;
