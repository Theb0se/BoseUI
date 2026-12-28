import type { PulseComponentMeta } from "../../types/component";

export const GrainWaveBackgroundMeta: PulseComponentMeta = {
  title: "Grain Wave Background",
  description: "Canvas 2D animated silk wave background layered with subtle analog film grain, gentle pointer parallax, six color presets, and automatic offscreen pausing.",
  tagline: "Flowing silk waves with analog film grain on Canvas 2D.",
  category: "Backgrounds",
  badges: ["New", "Backgrounds", "Canvas", "Reduced Motion"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["grain wave background react", "silk wave animation tailwind", "animated grain background canvas"],
  features: ["Lightweight Canvas 2D silk ribbons with tileable film grain.", "Six color presets plus custom 4-color palette support.", "Automatic IntersectionObserver pause when scrolled offscreen."],
  accessibility: ["Decorative canvas marked aria-hidden and falls back to a calm static frame under prefers-reduced-motion."],
  props: [
    { name: "preset", type: '"obsidian" | "amber" | "ocean" | "rose" | "aurora" | "paper"', default: '"obsidian"', description: "Built-in color palette preset." },
    { name: "colors", type: "[string, string, string, string]", default: "undefined", description: "Custom 4-color palette override." },
    { name: "speed", type: "number", default: "1", description: "Animation speed multiplier." },
    { name: "grainOpacity", type: "number", default: "0.14", description: "Analog film grain strength (0–0.35)." },
    { name: "waveCount", type: "number", default: "5", description: "Number of flowing silk layers (3–8)." },
    { name: "interactive", type: "boolean", default: "true", description: "Enables subtle pointer parallax." },
  ],
  usageCode: `import { GrainWaveBackground } from "@/components/ui/grain-wave-background";\n\nexport function GrainWaveDemo() {\n  return <GrainWaveBackground preset="amber" className="h-[340px]" />;\n}`,
};

export default GrainWaveBackgroundMeta;
