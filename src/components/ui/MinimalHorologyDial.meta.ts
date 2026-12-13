import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Minimal Horology Dial",
  description:
    "Hardware-bezel minimal analog timepiece widget featuring 60 calibrated index ticks, a luminous sweeping second hand, solar/lunar indicator jewel, and live timezone switching.",
  tagline: "Machined analog timepiece dial with live timezone tabs and sweep second hand.",
  category: "Widgets",
  badges: ["New", "Widgets", "Horology", "Interactive"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "minimal horology dial",
    "analog clock widget",
    "hardware clock react",
    "timezone dial",
    "svg sweep clock",
  ],
  features: [
    "Anodized instrument bezel housing a recessed 60-tick circular dial.",
    "Real-time smooth sweeping second hand with prefers-reduced-motion fallback.",
    "Interactive UTC, NYC, LON, and TYO timezone switcher with spring pill indicator.",
    "Tabular monospace telemetry readout with solar/lunar phase LED.",
  ],
  accessibility: [
    "Timezone tabs expose role='tablist', role='tab', and aria-selected attributes.",
    "Dial SVG announces current formatted time and timezone via aria-label.",
    "Respects prefers-reduced-motion by stepping seconds cleanly instead of sub-second sweeping.",
  ],
  props: [
    {
      name: "defaultZone",
      type: '"UTC" | "NYC" | "LON" | "TYO"',
      default: '"UTC"',
      description: "Initial timezone preset displayed on the dial.",
    },
    {
      name: "showTelemetry",
      type: "boolean",
      default: "true",
      description: "Toggles the digital time and solar/lunar readout footer.",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description: "Additional Tailwind CSS classes merged onto the outer bezel.",
    },
  ],
  usageCode: `import { MinimalHorologyDial } from "@/components/ui/minimal-horology-dial";

export function Example() {
  return <MinimalHorologyDial defaultZone="NYC" />;
}`,
};

export default meta;
