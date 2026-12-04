import type { PulseComponentMeta } from "../../types/component";

export const ComparisonLoupeGalleryMeta: PulseComponentMeta = {
  title: "Comparison Loupe Gallery",
  description:
    "Dual-mode image inspection gallery combining a draggable before/after split divider with a spring-following optical magnifier loupe.",
  tagline: "Before/after split slider and spring optical loupe magnifier.",
  category: "Gallery",
  badges: ["Comparison", "Loupe", "Slider", "Spring"],
  createdAt: "2026-12-04",
  featured: false,
  keywords: [
    "comparison gallery",
    "before after slider",
    "image loupe",
    "magnifier gallery",
    "split view react",
  ],
  features: [
    "Split mode with pointer-scrubbable clip-path divider and customizable before/after labels.",
    "Loupe mode with a spring-tracked circular magnifier and selectable 1.75x / 2.25x / 3x zoom.",
    "Thumbnail pair selector strip with sliding mode pill indicator.",
  ],
  accessibility: [
    "Split divider implements role='slider' with aria-valuemin, aria-valuemax, aria-valuenow, and ArrowLeft/ArrowRight/Home/End keyboard control.",
    "Respects prefers-reduced-motion by disabling spring smoothing on the loupe and mode pill.",
  ],
  props: [
    {
      name: "items",
      type: "ComparisonItem[]",
      required: true,
      description: "Array of comparison pairs with beforeSrc, afterSrc, alt, and optional labels/title/caption.",
    },
    {
      name: "defaultMode",
      type: '"split" | "loupe"',
      default: '"split"',
      description: "Initial inspection mode.",
    },
    {
      name: "defaultSplit",
      type: "number",
      default: "50",
      description: "Initial split divider percentage (0–100).",
    },
    {
      name: "className",
      type: "string",
      description: "Optional container class name.",
    },
  ],
  usageCode: `import { ComparisonLoupeGallery } from "@/components/ui/comparison-loupe-gallery";

export function Example() {
  return <ComparisonLoupeGallery items={items} defaultMode="split" />;
}`,
};

export default ComparisonLoupeGalleryMeta;
