import type { PulseComponentMeta } from "../../types/component";

export const ViewModeButtonMeta: PulseComponentMeta = {
  title: "View Mode Button",
  description: "Segmented view switcher for List, Grid, and Board layouts with a sliding shared-layout pill highlight.",
  tagline: "Segmented view toggle with sliding layoutId indicator.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["view mode toggle react", "segmented button tailwind", "layoutId switcher"],
  features: ["Shared-layout sliding pill indicator.", "Controlled and uncontrolled mode support."],
  accessibility: ["Uses radiogroup semantics with aria-checked and visible focus rings."],
  props: [
    { name: "value", type: '"list" | "grid" | "board"', default: "undefined", description: "Controlled active view." },
    { name: "defaultValue", type: '"list" | "grid" | "board"', default: '"grid"', description: "Initial uncontrolled view." },
    { name: "onChange", type: "(mode: ViewMode) => void", default: "undefined", description: "Change handler." },
  ],
  usageCode: `import { ViewModeButton } from "@/components/ui/view-mode-button";\n\nexport function ViewModeDemo() {\n  return <ViewModeButton defaultValue="grid" />;\n}`,
};

export default ViewModeButtonMeta;
