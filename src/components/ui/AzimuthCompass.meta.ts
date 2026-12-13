import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Azimuth Compass",
  description:
    "Machined 360-degree azimuth compass instrument with spring-damped rotating dial rose, cardinal N/E/S/W snap buttons, and live bearing scrubber.",
  tagline: "360° hardware azimuth compass with spring rotation and bearing scrubber.",
  category: "Widgets",
  badges: ["New", "Widgets", "Navigation", "Interactive"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "azimuth compass",
    "compass widget react",
    "bearing dial component",
    "navigation instrument ui",
  ],
  features: [
    "36-tick calibrated degree bezel with spring-animated rose rotation.",
    "Live degree and octant heading readout (e.g. 42° NE).",
    "Interactive 0–359° scrubber plus N/E/S/W cardinal snap buttons.",
  ],
  accessibility: [
    "Range scrubber exposes clear aria-label for bearing rotation.",
    "Dial SVG announces active heading in degrees and cardinal direction.",
  ],
  props: [
    { name: "initialBearing", type: "number", default: "42", description: "Initial heading in degrees (0-359)." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { AzimuthCompass } from "@/components/ui/azimuth-compass";

export function Example() {
  return <AzimuthCompass initialBearing={135} />;
}`,
};

export default meta;
