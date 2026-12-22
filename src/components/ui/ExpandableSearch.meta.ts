import type { PulseComponentMeta } from "../../types/component";

export const ExpandableSearchMeta: PulseComponentMeta = {
  title: "Expandable Search",
  description:
    "Compact toolbar search icon that morphs smoothly into a pill search field on click and collapses on Escape.",
  tagline: "Compact search icon that expands smoothly into an input field.",
  category: "Navigation",
  badges: ["New", "Navigation", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["expandable search react", "animated search bar", "toolbar search tailwind"],
  features: [
    "Saves navbar space by collapsing to a 36px circle until clicked.",
    "Auto-focuses on open and resets/collapses on Escape.",
  ],
  accessibility: ["Clear aria-labels on open, input, and close controls."],
  props: [
    { name: "placeholder", type: "string", default: '"Search…"', description: "Placeholder text." },
    { name: "onSearch", type: "(query: string) => void", description: "Fired as query changes." },
  ],
  usageCode: `import { ExpandableSearch } from "@/components/ui/expandable-search";

export function HeaderSearch() {
  return <ExpandableSearch onSearch={(q) => console.log(q)} />;
}`,
};

export default ExpandableSearchMeta;
