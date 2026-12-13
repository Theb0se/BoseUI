import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Airspace Flight Tile",
  description:
    "Compact anodized flight telemetry tile with animated great-circle route arc, gate badge, and interactive multi-leg selector.",
  tagline: "Luminous aviation arc readout for live flight legs and gates.",
  category: "Widgets",
  badges: ["Widget", "Aviation", "Telemetry"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "flight",
    "aviation",
    "arrival",
    "boarding pass",
    "gate",
    "widget",
  ],
  features: [
    "Animated SVG parabolic flight path tuned to live leg completion",
    "Interactive flight leg selector updating origin, destination, terminal, and ETA",
    "Semantic status pill for In Air, Boarding, and On Time states",
    "Reduced-motion safe progress curve and tabular numerals",
  ],
  accessibility: [
    "Uses role='tablist' and aria-selected states on leg switcher buttons",
    "Includes descriptive aria-label on the SVG flight trajectory diagram",
    "High-contrast focus rings and light/dark instrument readability",
  ],
  props: [
    {
      name: "legs",
      type: "FlightLeg[]",
      description: "Array of flight leg records to display and switch between.",
    },
    {
      name: "initialLegIndex",
      type: "number",
      default: "0",
      description: "Initial active leg index on mount.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional classes merged onto the outer instrument bezel.",
    },
  ],
  usageCode: `import { AirspaceFlightTile } from "@/components/ui/airspace-flight-tile";

export function FlightStatusWidget() {
  return <AirspaceFlightTile />;
}`,
};
