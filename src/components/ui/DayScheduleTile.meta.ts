import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Day Schedule Tile",
  description:
    "Desk calendar hardware widget displaying a large tabular day readout, animated day-stepping transitions, and color-coded upcoming event rows.",
  tagline: "Compact day-stepper calendar widget with upcoming event slots.",
  category: "Widgets",
  badges: ["New", "Widgets", "Calendar", "Interactive"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "day schedule tile",
    "calendar widget react",
    "date card component",
    "schedule widget ui",
  ],
  features: [
    "Previous/Next day stepper with AnimatePresence vertical transition.",
    "Color-coded event dots and tabular monospace timestamps.",
    "Respects prefers-reduced-motion.",
  ],
  accessibility: [
    "Navigation stepper buttons expose descriptive aria-label and disabled states.",
  ],
  props: [
    { name: "defaultDayIndex", type: "number", default: "0", description: "Initial schedule day index (0-2)." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { DayScheduleTile } from "@/components/ui/day-schedule-tile";

export function Example() {
  return <DayScheduleTile defaultDayIndex={0} />;
}`,
};

export default meta;
