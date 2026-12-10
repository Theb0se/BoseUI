import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Halftone Reveal",
  description:
    "Monochrome Canvas 2D halftone dot screen that samples an image into luminance-scaled dots with a diagonal reveal sweep and pointer-proximity magnification.",
  tagline: "Luminance-scaled halftone dot screen with diagonal reveal and hover magnification.",
  category: "Motion",
  badges: ["Canvas 2D", "Halftone", "Interactive", "Reduced Motion"],
  createdAt: "2026-12-10",
  keywords: [
    "react halftone image effect",
    "halftone dot reveal canvas",
    "monochrome dot screen react",
    "stipple image animation",
    "canvas halftone shader",
  ],
  features: [
    "Samples source image luminance into an evenly spaced halftone dot matrix",
    "Diagonal wave reveal on mount with a built-in replay control",
    "Pointer-proximity dot magnification that smoothly relaxes on leave",
    "CORS-safe fallback luminance gradient and instant static render under prefers-reduced-motion",
  ],
  accessibility: [
    "Canvas exposes role='img' and aria-label from the alt prop",
    "Replay button includes aria-label and visible focus ring",
  ],
  props: [
    {
      name: "src",
      type: "string",
      description: "Image URL sampled into halftone dots.",
    },
    {
      name: "alt",
      type: "string",
      default: '"Editorial studio portrait rendered as halftone dots"',
      description: "Accessible description for the halftone canvas.",
    },
    {
      name: "dotSpacing",
      type: "number",
      default: "10",
      description: "Grid spacing between dot centers in CSS pixels (6 to 18).",
    },
    {
      name: "dotColor",
      type: "string",
      default: '"#fafafa"',
      description: "Fill color for the halftone dots.",
    },
    {
      name: "backgroundColor",
      type: "string",
      default: '"#09090b"',
      description: "Background color behind the halftone grid.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the container.",
    },
  ],
  usageCode: `import { HalftoneReveal } from "@/components/ui/halftone-reveal";

export default function HalftoneRevealDemo() {
  return <HalftoneReveal dotSpacing={10} />;
}
`,
};
