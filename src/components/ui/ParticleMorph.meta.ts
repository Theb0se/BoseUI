import type { PulseComponentMeta } from "../../types/component";

export const ParticleMorphMeta: PulseComponentMeta = {
  title: "Particle Morph",
  description: "Canvas dot-matrix morph that sends particles swirling smoothly between words and SVG path icons, with pointer scatter and click burst physics.",
  tagline: "Swirling canvas particle morph between words and SVG icons.",
  category: "Motion",
  badges: ["New", "Canvas", "Framer Motion", "Reduced Motion"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["particle morph react", "canvas particle text animation", "svg particle morph tailwind"],
  features: ["Swirling damped spring physics up to 5,000 dots with single-path rendering.", "Supports both text strings and SVG path icon objects.", "Pointer scatter repulsion, click burst impulse, and automatic sleep at rest."],
  accessibility: ["Canvas exposes role=img with aria-label and cross-fades cleanly under prefers-reduced-motion."],
  props: [
    { name: "shape", type: "string | ParticleIcon", default: "interactive demo", description: "Word string or SVG path icon object." },
    { name: "gap", type: "number", default: "4", description: "Distance between dots in pixels." },
    { name: "dotSize", type: "number", default: "gap * 0.75", description: "Diameter of each dot in pixels." },
    { name: "duration", type: "number", default: "0.9", description: "Approximate morph duration in seconds." },
    { name: "scatterRadius", type: "number", default: "48", description: "Pointer repulsion radius in pixels (0 disables)." },
    { name: "onSettled", type: "() => void", default: "undefined", description: "Called once dots come to rest in the new shape." },
  ],
  usageCode: `import { ParticleMorph } from "@/components/ui/particle-morph";\n\nexport function ParticleMorphDemo() {\n  return <ParticleMorph shape="BoseUI" className="h-44" />;\n}`,
};

export default ParticleMorphMeta;
