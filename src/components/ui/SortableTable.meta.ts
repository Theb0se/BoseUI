import type { PulseComponentMeta } from "../../types/component";

export const SortableTableMeta: PulseComponentMeta = {
  title: "Sortable Table",
  description:
    "Responsive data table with rotating sort chevrons, tabular numeric alignment, and smooth row reordering powered by Framer Motion layout.",
  tagline: "Data table with animated row sorting and rotating chevrons.",
  category: "Cards",
  badges: ["New", "Data", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["sortable table react", "animated table framer motion", "tailwind data table"],
  features: [
    "Click any column header to toggle ascending/descending sort with animated row reorder.",
    "Tabular numerals keep numeric columns aligned across updates.",
    "Horizontal scroll wrapper keeps layout clean on narrow screens.",
  ],
  accessibility: ["Semantic table markup with keyboard-focusable sort buttons."],
  props: [
    { name: "rows", type: "SortableRow[]", description: "Row items ({ id, name, category, sizeKb })." },
    { name: "className", type: "string", description: "Optional Tailwind classes." },
  ],
  usageCode: `import { SortableTable } from "@/components/ui/sortable-table";

export function BundleTable() {
  return <SortableTable />;
}`,
};

export default SortableTableMeta;
