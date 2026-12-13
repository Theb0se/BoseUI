import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "World Time Dial",
  description:
    "Numeric Arabic-numeral world clock instrument with live city switching (San Francisco, New York, London, Tokyo), cyan sweep hand, and daylight telemetry.",
  tagline: "Arabic-numeral world time dial with instant city switching.",
  category: "Widgets",
  badges: ["New", "Widgets", "World Clock", "Interactive"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "world time dial",
    "numeric analog clock",
    "world clock widget",
    "timezone switcher react",
  ],
  features: [
    "Crisp 1–12 monospace numerals on a recessed hardware dial.",
    "Four-city bezel switcher with Framer Motion layoutId active pill.",
    "Automatic daylight/night badge and tabular digital readout.",
  ],
  accessibility: [
    "City buttons expose aria-pressed states inside a semantic group.",
    "SVG dial includes a descriptive aria-label reflecting the selected city and time.",
    "Supports prefers-reduced-motion cleanly.",
  ],
  props: [
    {
      name: "defaultCity",
      type: '"SFO" | "NYC" | "LON" | "TYO"',
      default: '"SFO"',
      description: "Initial city selected on the dial.",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description: "Additional Tailwind CSS classes merged onto the outer bezel.",
    },
  ],
  usageCode: `import { WorldTimeDial } from "@/components/ui/world-time-dial";

export function Example() {
  return <WorldTimeDial defaultCity="TYO" />;
}`,
};

export default meta;
