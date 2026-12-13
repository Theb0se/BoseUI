import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Quartz Digital Clock",
  description:
    "Animated hardware-instrument digital clock with spring-rolling digit drums, 60-second sweep bar, 12H/24H toggle, and multi-timezone switcher.",
  tagline: "Rolling-digit quartz readout with live sweep bar and world zones.",
  category: "Widgets",
  badges: ["Widget", "Clock", "Animated"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "digital clock",
    "animated clock",
    "quartz clock",
    "timezone",
    "rolling digits",
    "widget",
  ],
  features: [
    "Spring-animated rolling digit drums on hours, minutes, and seconds",
    "Interactive 12H / 24H mode toggle with live AM/PM indicator badge",
    "World timezone selector switching smoothly across LOCAL, UTC, NYC, and TYO",
    "Linear 60-second sweep progress bar and prefers-reduced-motion fallback",
  ],
  accessibility: [
    "Respects prefers-reduced-motion by disabling vertical digit slide and blur",
    "Uses role='tablist' and aria-selected states for timezone buttons",
    "Accessible aria-pressed state on 12H/24H mode toggle with visible focus rings",
  ],
  props: [
    {
      name: "defaultZone",
      type: '"LOCAL" | "UTC" | "NYC" | "TYO"',
      default: '"LOCAL"',
      description: "Initial timezone selected when the clock mounts.",
    },
    {
      name: "defaultUse24Hour",
      type: "boolean",
      default: "false",
      description: "Whether the clock starts in 24-hour format.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional classes merged onto the outer instrument bezel.",
    },
  ],
  usageCode: `import { QuartzDigitalClock } from "@/components/ui/quartz-digital-clock";

export function ClockWidget() {
  return <QuartzDigitalClock />;
}`,
};
