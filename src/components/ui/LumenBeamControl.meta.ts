import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Lumen Beam Control",
  description:
    "Machined flashlight intensity dial widget with four stepped output detents (OFF, LOW, MED, TURBO), ambient amber optical glow, and master power toggle.",
  tagline: "4-step flashlight lumen controller with optical glow and power detent.",
  category: "Widgets",
  badges: ["New", "Widgets", "Hardware", "Utility"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "lumen beam control",
    "flashlight widget react",
    "torch toggle ui",
    "brightness stepper",
  ],
  features: [
    "Four tactile brightness detents from 0 lm (OFF) to 1,100 lm (TURBO).",
    "Dynamic warm amber optical bloom proportional to output intensity.",
    "Dedicated master power toggle with instant recall.",
  ],
  accessibility: [
    "Power button and step buttons expose aria-pressed states.",
    "High-contrast amber and neutral focus rings for keyboard navigation.",
  ],
  props: [
    {
      name: "defaultLevel",
      type: "0 | 1 | 2 | 3",
      default: "2",
      description: "Initial brightness step (0=OFF, 1=LOW, 2=MED, 3=TURBO).",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description: "Additional Tailwind CSS classes merged onto the outer bezel.",
    },
  ],
  usageCode: `import { LumenBeamControl } from "@/components/ui/lumen-beam-control";

export function Example() {
  return <LumenBeamControl defaultLevel={2} />;
}`,
};

export default meta;
