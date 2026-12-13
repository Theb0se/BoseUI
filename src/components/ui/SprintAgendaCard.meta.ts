import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Sprint Agenda Card",
  description:
    "Interactive task agenda slate widget with spring-detent checkboxes, live completion fraction counter, and scheduled time slots.",
  tagline: "Interactive daily agenda widget with spring checkboxes and progress counter.",
  category: "Widgets",
  badges: ["New", "Widgets", "Productivity", "Interactive"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "sprint agenda card",
    "minimal agenda widget",
    "task checklist react",
    "todo widget ui",
  ],
  features: [
    "Tactile checkbox rows with spring scale micro-animation.",
    "Live completed/total fraction badge.",
    "Clean strikethrough and contrast transition on completion.",
  ],
  accessibility: [
    "Each task row exposes role='checkbox' and aria-checked.",
    "Honors prefers-reduced-motion.",
  ],
  props: [
    { name: "initialItems", type: "AgendaItem[]", default: "DEFAULT_TASKS", description: "Initial list of agenda items." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { SprintAgendaCard } from "@/components/ui/sprint-agenda-card";

export function Example() {
  return <SprintAgendaCard />;
}`,
};

export default meta;
