import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Heritage Calibre Dial",
  description:
    "Classical Roman-numeral instrument timepiece with an integrated 60-second sub-dial and switchable mechanical sweep vs. 1Hz quartz tick movement.",
  tagline: "Roman-numeral horology dial with 60s sub-dial and movement toggle.",
  category: "Widgets",
  badges: ["New", "Widgets", "Roman Dial", "Mechanical"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "heritage calibre dial",
    "roman numeral clock",
    "analog watch widget",
    "sub dial clock react",
  ],
  features: [
    "Roman numerals XII–XI paired with a dotted inner chapter ring.",
    "Independent 60-second amber sub-dial at the 6 o'clock position.",
    "Live toggle between mechanical sweep and 1Hz quartz step movement.",
  ],
  accessibility: [
    "Movement toggle button exposes aria-pressed state and keyboard focus ring.",
    "Provides descriptive SVG aria-label and reduced-motion step fallback.",
  ],
  props: [
    {
      name: "defaultMovement",
      type: '"sweep" | "quartz"',
      default: '"sweep"',
      description: "Initial second-hand movement cadence.",
    },
    {
      name: "calibreLabel",
      type: "string",
      default: '"CAL. B-02"',
      description: "Calibre badge label rendered at the top of the faceplate.",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description: "Additional Tailwind CSS classes merged onto the outer bezel.",
    },
  ],
  usageCode: `import { HeritageCalibreDial } from "@/components/ui/heritage-calibre-dial";

export function Example() {
  return <HeritageCalibreDial defaultMovement="sweep" />;
}`,
};

export default meta;
