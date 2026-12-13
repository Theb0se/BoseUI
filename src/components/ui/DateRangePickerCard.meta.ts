import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Date Range Picker Card",
  description:
    "Interactive calendar date range picker widget where the first tap sets the start date, the second sets the end date, and days between highlight cleanly.",
  tagline: "Tap-to-select date range calendar with animated month transitions.",
  category: "Widgets",
  badges: ["Widget", "Calendar", "Picker"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "date range",
    "calendar",
    "date picker",
    "schedule",
    "booking",
    "widget",
  ],
  features: [
    "Two-tap range selection automatically ordering reversed end dates",
    "Directional slide transition when stepping across previous and next months",
    "Live formatted range summary header and connected range fill track",
    "Full light and dark mode contrast with prefers-reduced-motion support",
  ],
  accessibility: [
    "Accessible Previous month and Next month icon button labels",
    "Each day cell announces its formatted date and selected state via aria-pressed",
    "Keyboard focus rings and reduced-motion transition bypass",
  ],
  props: [
    {
      name: "defaultYear",
      type: "number",
      description: "Initial calendar year displayed on mount.",
    },
    {
      name: "defaultMonth",
      type: "number",
      description: "Initial zero-indexed month (0-11) displayed on mount.",
    },
    {
      name: "onChange",
      type: "(start: Date | null, end: Date | null) => void",
      description: "Callback invoked when start or end date selection changes.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional classes merged onto the outer card container.",
    },
  ],
  usageCode: `import { DateRangePickerCard } from "@/components/ui/date-range-picker-card";

export function BookingRangeWidget() {
  return <DateRangePickerCard />;
}`,
};
