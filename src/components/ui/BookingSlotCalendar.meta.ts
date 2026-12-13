import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Booking Slot Calendar",
  description:
    "Dynamic weekly appointment picker with animated week transitions, configurable time slots, per-date slot availability, and dark-mode contrast.",
  tagline: "Pick a day and book from dynamic or per-date appointment slots.",
  category: "Widgets",
  badges: ["Widget", "Calendar", "Booking"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "booking calendar",
    "appointment picker",
    "time slots",
    "scheduling",
    "google calendar",
    "widget",
  ],
  features: [
    "Progressive selection flow: displays calendar first, then reveals staggered time slots after a date is chosen",
    "Accepts string[] or object slots with per-slot availability flags and getSlotsForDate resolver",
    "Locks past days and past weeks while sliding across future weeks and resetting slot selection on date changes",
    "Single-border 360px card supporting light mode, dark mode, animated empty state, and reduced motion",
  ],
  accessibility: [
    "Disables past days and unavailable time slots with proper aria-disabled states",
    "Day and slot controls expose aria-label and aria-pressed feedback",
    "Visible focus rings and prefers-reduced-motion transition fallbacks",
  ],
  props: [
    {
      name: "title",
      type: "string",
      default: '"Book a slot"',
      description: "Primary card heading displayed beside the calendar icon.",
    },
    {
      name: "subtitle",
      type: "string",
      default: '"30 min · video call"',
      description: "Meeting duration or video call summary below the title.",
    },
    {
      name: "slots",
      type: "readonly (string | { label: string; available?: boolean })[]",
      description:
        "Array of time slot labels or slot objects with individual availability flags.",
    },
    {
      name: "unavailableSlots",
      type: "readonly string[]",
      default: "[]",
      description: "Slot labels to mark unavailable for booking.",
    },
    {
      name: "getSlotsForDate",
      type: "(date: Date) => readonly BookingSlotInput[]",
      description:
        "Optional callback returning date-specific time slots whenever the selected day changes.",
    },
    {
      name: "defaultSelectedSlot",
      type: "string | null",
      default: "null",
      description: "Optional slot pre-selected on initial render.",
    },
    {
      name: "onBook",
      type: "(date: Date, slot: string) => void",
      description: "Callback fired when a user clicks an available time slot.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional classes merged onto the outer card wrapper.",
    },
  ],
  usageCode: `import { BookingSlotCalendar } from "@/components/ui/booking-slot-calendar";

export function SchedulingWidget() {
  return (
    <BookingSlotCalendar
      slots={["9:00 AM", "10:00 AM", "11:30 AM", "2:00 PM"]}
      unavailableSlots={["10:00 AM"]}
    />
  );
}`,
};
