import type { PulseComponentMeta } from "../../types/component";

export const StackedDeckTabsMeta: PulseComponentMeta = {
  title: "Stacked Deck Tabs",
  description: "3D stacked card tabs with GPU-composited depth fanning, subtle perspective tilt on hover, scoped layoutId pill indicator, and keyboard arrow navigation.",
  tagline: "Stacked 3D deck tabs with smooth depth fanning and spring tilt.",
  category: "Navigation",
  badges: ["New", "Navigation", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["stacked deck tabs react", "3d animated tabs framer motion", "card stack tabs tailwind"],
  features: ["GPU-only transform/opacity fanning with subtle rotateX tilt.", "Scoped layoutId pill prevents collisions across multiple instances.", "Click peeking cards or use Arrow Left/Right keys to switch tabs."],
  accessibility: ["Full tablist/tab/tabpanel semantics with keyboard arrow support and prefers-reduced-motion fallback."],
  props: [
    { name: "tabs", type: "StackedTabItem[]", default: "DEFAULT_TABS", description: "Array of tabs with title, value, and card content." },
    { name: "defaultValue", type: "string", default: "first tab", description: "Initial active tab value." },
    { name: "containerClassName", type: "string", default: "undefined", description: "Extra classes for the tab bar." },
    { name: "activeTabClassName", type: "string", default: "undefined", description: "Extra classes for the active indicator pill." },
    { name: "contentClassName", type: "string", default: "undefined", description: "Extra classes for the deck container." },
  ],
  usageCode: `import { StackedDeckTabs } from "@/components/ui/stacked-deck-tabs";\n\nexport function StackedTabsDemo() {\n  return <StackedDeckTabs />;\n}`,
};

export default StackedDeckTabsMeta;
