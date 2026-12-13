import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Circadian Sleep Gauge",
  description:
    "Sleep telemetry instrument widget with an animated radial quality score arc, multi-stage Deep/REM/Light breakdown bar, and interactive stage inspection chips.",
  tagline: "Radial sleep score instrument with Deep, REM, and Light stage breakdown.",
  category: "Widgets",
  badges: ["New", "Widgets", "Biometric", "Radial"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "circadian sleep gauge",
    "sleep score widget",
    "sleep stages react",
    "radial health meter",
  ],
  features: [
    "Spring-animated SVG score ring paired with total duration telemetry.",
    "Segmented sleep-stage distribution bar highlighting Deep, REM, and Light ratios.",
    "Interactive stage breakdown selector.",
  ],
  accessibility: [
    "Stage selector chips expose aria-pressed and focus-visible rings.",
    "Honors prefers-reduced-motion.",
  ],
  props: [
    { name: "score", type: "number", default: "88", description: "Sleep quality score (0-100)." },
    { name: "totalDuration", type: "string", default: '"7h 40m"', description: "Formatted sleep duration." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { CircadianSleepGauge } from "@/components/ui/circadian-sleep-gauge";

export function Example() {
  return <CircadianSleepGauge score={91} totalDuration="8h 05m" />;
}`,
};

export default meta;
