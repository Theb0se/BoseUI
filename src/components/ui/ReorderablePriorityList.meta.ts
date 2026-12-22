import type { PulseComponentMeta } from "../../types/component";

export const ReorderablePriorityListMeta: PulseComponentMeta = {
  title: "Reorderable Priority List",
  description:
    "Drag-and-drop vertical list powered by Framer Motion Reorder with elevation lift, grip handles, and live rank numbers.",
  tagline: "Draggable vertical list with spring displacement and live rank numbers.",
  category: "Navigation",
  badges: ["New", "Navigation", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "reorderable list react",
    "drag and drop list framer motion",
    "priority queue ui",
    "tailwind sortable list",
  ],
  features: [
    "Smooth sibling displacement built directly on Framer Motion Reorder.Group.",
    "Subtle scale and shadow lift while dragging an item.",
    "Updates rank numbers live as items settle into their new order.",
  ],
  accessibility: [
    "Respects prefers-reduced-motion by disabling drag scale elevation.",
    "Maintains readable contrast and clear visual ordering cues.",
  ],
  props: [
    { name: "items", type: "PriorityItem[]", description: "Initial list items ({ id, title, tag })." },
    { name: "onReorder", type: "(items: PriorityItem[]) => void", description: "Called with the updated order after dragging." },
  ],
  usageCode: `import { ReorderablePriorityList } from "@/components/ui/reorderable-priority-list";

export function TasksExample() {
  return <ReorderablePriorityList onReorder={(next) => console.log(next)} />;
}`,
};

export default ReorderablePriorityListMeta;
