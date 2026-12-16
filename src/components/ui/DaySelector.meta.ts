import type { PulseComponentMeta } from "../../types/component";

export const DaySelectorMeta: PulseComponentMeta = {
  title: "Day Selector",
  description:
    "An animated date picker for selecting days with smooth Framer Motion spring transitions, lightweight interactions, and accessible reduced-motion support.",
  tagline: "A fluid, spring-powered date picker for React.",
  category: "Motion",
  badges: ["New", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-16",
  featured: false,
  keywords: [
    "day-selector",
    "date-picker",
    "date selector",
    "calendar",
    "framer-motion",
    "react component",
    "tailwind css",
    "animated date picker",
  ],
  features: [
    "Configurable number of upcoming days.",
    "Smooth shared-layout spring animation between selected dates.",
    "Selection callback returns the selected JavaScript Date object.",
    "Memoized date items to minimize unnecessary re-renders.",
    "Light and dark theme support with Tailwind CSS.",
    "Customizable styling through className and Tailwind cn() merging.",
    "Respects system prefers-reduced-motion settings.",
  ],
  accessibility: [
    "Uses semantic button elements for date selection.",
    "Supports keyboard interaction and visible focus indicators.",
    "Respects prefers-reduced-motion system preferences.",
    "Forwards standard HTML and ARIA attributes to the root element.",
  ],
  props: [
    {
      name: "nextDaysCount",
      type: "number",
      default: "15",
      description: "Number of upcoming days to display, starting from today.",
    },
    {
      name: "onDateSelect",
      type: "(date: Date) => void",
      default: "undefined",
      description:
        "Callback fired when a day is selected. Receives the selected date as a JavaScript Date object.",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description:
        "Additional Tailwind CSS classes for customizing the selector container.",
    },
    {
      name: "children",
      type: "React.ReactNode",
      default: "undefined",
      description:
        "Not supported. The component renders its own date selection interface.",
    },
  ],
  usageCode: `import { DaySelector } from "@/components/ui/day-selector";

export function Example() {
  return (
    <DaySelector
      nextDaysCount={15}
      onDateSelect={(date) => {
        console.log("Selected date:", date);
      }}
      className="w-full max-w-md"
    />
  );
}`,
};

export default DaySelectorMeta;
