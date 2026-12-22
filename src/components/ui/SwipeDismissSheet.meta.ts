import type { PulseComponentMeta } from "../../types/component";

export const SwipeDismissSheetMeta: PulseComponentMeta = {
  title: "Swipe Dismiss Sheet",
  description:
    "Bottom sheet overlay with rubber-band drag physics, velocity-aware dismissal, backdrop opacity tied to drag progress, and Escape support.",
  tagline: "Draggable bottom sheet with velocity-aware swipe-to-dismiss.",
  category: "Overlays",
  badges: ["New", "Overlays", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "bottom sheet react",
    "swipe dismiss drawer",
    "framer motion sheet",
    "mobile drawer tailwind",
  ],
  features: [
    "Vertical drag gesture with elastic top resistance and velocity-based dismissal.",
    "Backdrop opacity smoothly fades as the sheet is dragged downward.",
    "Supports Escape key, backdrop click, and close button dismissal.",
  ],
  accessibility: [
    "Uses role='dialog' with aria-modal='true' and accessible close button.",
    "Disables drag translation when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "triggerLabel", type: "string", default: '"Open sheet"', description: "Label for the open trigger button." },
    { name: "title", type: "string", default: '"Export settings"', description: "Heading shown inside the sheet." },
    { name: "children", type: "ReactNode", description: "Custom body content." },
  ],
  usageCode: `import { SwipeDismissSheet } from "@/components/ui/swipe-dismiss-sheet";

export function SheetDemo() {
  return <SwipeDismissSheet triggerLabel="Open sheet" title="Export settings" />;
}`,
};

export default SwipeDismissSheetMeta;
