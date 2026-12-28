import type { PulseComponentMeta } from "../../types/component";

export const DitherGradientBannerMeta: PulseComponentMeta = {
  title: "Dither Gradient Banner",
  description:
    "Full-width editorial banner backed by an animated Bayer 4×4 dithered gradient horizon in rose, monochrome, or amber.",
  tagline: "Editorial banner with a subtle animated Bayer dither horizon.",
  category: "Backgrounds",
  badges: ["New", "Dither", "Canvas 2D", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "dither gradient banner",
    "bayer horizon background",
    "retro dither react",
    "canvas dither wave",
  ],
  features: [
    "Animated 4×4 ordered dither wave with tunable cell size.",
    "Three calibrated palettes: rose, mono, and amber for both light and dark themes.",
    "Keeps foreground text crisp with balanced canvas opacity.",
  ],
  accessibility: [
    "Decorative canvas marked aria-hidden='true'.",
    "Renders a static frame when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "palette", type: '"rose" | "mono" | "amber"', default: '"rose"', description: "Color palette for the dithered horizon." },
    { name: "cellSize", type: "number", default: "4", description: "Pixel size of each dither cell." },
    { name: "title", type: "string", default: '"Ordered Dither Horizon"', description: "Banner heading text." },
    { name: "subtitle", type: "string", description: "Optional supporting copy." },
  ],
  usageCode: `import { DitherGradientBanner } from "@/components/ui/dither-gradient-banner";

export function HeroStrip() {
  return <DitherGradientBanner palette="rose" cellSize={4} />;
}`,
};

export default DitherGradientBannerMeta;
