import type { PulseComponentMeta } from "../../types/component";

export const FloatingSelectionToolbarMeta: PulseComponentMeta = {
  title: "Floating Selection Toolbar",
  description:
    "Context toolbar that appears above highlighted text using DOM Range geometry and settles with Framer Motion spring motion.",
  tagline: "Spring-anchored action toolbar that tracks highlighted text selections.",
  category: "Overlays",
  badges: ["New", "Overlays", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "selection toolbar react",
    "floating text toolbar",
    "medium style tooltip",
    "framer motion overlay",
  ],
  features: [
    "Tracks live DOM text selections inside its container and clamps horizontally to avoid clipping.",
    "Preserves the browser text selection when clicking toolbar actions via onMouseDown preventDefault.",
    "Includes Copy, Quote, and Mark actions with inline confirmation feedback.",
  ],
  accessibility: [
    "Uses role='toolbar' with descriptive aria-label and visible focus rings.",
    "Disables scale and offset animations when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "children", type: "ReactNode", description: "Selectable content inside the container." },
    { name: "onAction", type: "(action, text) => void", description: "Fired when Copy, Quote, or Mark is pressed." },
    { name: "className", type: "string", description: "Additional Tailwind classes." },
  ],
  usageCode: `import { FloatingSelectionToolbar } from "@/components/ui/floating-selection-toolbar";

export function ArticleReader() {
  return (
    <FloatingSelectionToolbar onAction={(action, text) => console.log(action, text)}>
      <p>Highlight any sentence here to open the floating toolbar.</p>
    </FloatingSelectionToolbar>
  );
}`,
};

export default FloatingSelectionToolbarMeta;
