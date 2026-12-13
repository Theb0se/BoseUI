import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Power Cell Module",
  description:
    "20-segment hardware battery gauge widget with spring-animated cell bars, live ETA recalculation, interactive charge level scrubber, and Charging/Eco Mode toggles.",
  tagline: "Segmented hardware power cell gauge with Charging and Eco Mode toggles.",
  category: "Widgets",
  badges: ["New", "Widgets", "Hardware", "Meter"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "power cell module",
    "battery widget react",
    "segmented energy meter",
    "hardware battery gauge",
  ],
  features: [
    "20 discrete calibrated battery segments animated via Framer Motion springs.",
    "Live ETA recalculation across Charging, Eco Mode, and Idle states.",
    "Interactive charge scrubber and dual hardware rocker buttons.",
  ],
  accessibility: [
    "Exposes role='meter' with aria-valuenow, aria-valuemin, and aria-valuemax.",
    "Toggle buttons use aria-pressed and high-contrast focus-visible rings.",
    "Honors prefers-reduced-motion.",
  ],
  props: [
    {
      name: "initialLevel",
      type: "number",
      default: "78",
      description: "Initial charge percentage between 5 and 100.",
    },
    {
      name: "defaultCharging",
      type: "boolean",
      default: "true",
      description: "Whether the cell begins in active charging state.",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description: "Additional Tailwind CSS classes merged onto the outer bezel.",
    },
  ],
  usageCode: `import { PowerCellModule } from "@/components/ui/power-cell-module";

export function Example() {
  return <PowerCellModule initialLevel={84} defaultCharging />;
}`,
};

export default meta;
