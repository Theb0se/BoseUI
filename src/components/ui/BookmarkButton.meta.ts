import type { PulseComponentMeta } from "../../types/component";

export const BookmarkButtonMeta: PulseComponentMeta = {
  title: "Bookmark Button",
  description: "Bookmark toggle button where the ribbon fills with a spring pop while the tabular count rolls up or down.",
  tagline: "Bookmark button with spring fill and rolling counter.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["bookmark button react", "save button animation", "counter roll button"],
  features: ["Spring pop fill on bookmark toggle.", "Directional rolling tabular counter."],
  accessibility: ["Uses aria-pressed and descriptive aria-label."],
  props: [
    { name: "bookmarked", type: "boolean", default: "undefined", description: "Controlled bookmark state." },
    { name: "defaultBookmarked", type: "boolean", default: "false", description: "Initial uncontrolled state." },
    { name: "count", type: "number", default: "42", description: "Base bookmark count." },
  ],
  usageCode: `import { BookmarkButton } from "@/components/ui/bookmark-button";\n\nexport function BookmarkDemo() {\n  return <BookmarkButton count={42} />;\n}`,
};

export default BookmarkButtonMeta;
