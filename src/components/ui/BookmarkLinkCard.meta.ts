import type { PulseComponentMeta } from "../../types/component";

export const BookmarkLinkCardMeta: PulseComponentMeta = {
  title: "Bookmark Link Card",
  description: "Saved URL card showing domain, title, truncated preview, and corner hover actions for copy, open, and remove.",
  tagline: "Saved link card with reveal-on-hover copy, open, and remove actions.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["bookmark card react", "link preview card tailwind", "saved url card"],
  features: ["Corner actions reveal cleanly on hover and focus-within.", "Inline copy confirmation and animated remove exit."],
  accessibility: ["All icon buttons include descriptive aria-labels and visible focus rings."],
  props: [
    { name: "title", type: "string", default: '"Designing Fluid Interfaces"', description: "Saved page title." },
    { name: "url", type: "string", default: '"https://boseui.site/docs/motion"', description: "Destination URL." },
    { name: "description", type: "string", default: "...", description: "Two-line preview text." },
    { name: "onRemove", type: "() => void", default: "undefined", description: "Callback after remove animation." },
  ],
  usageCode: `import { BookmarkLinkCard } from "@/components/ui/bookmark-link-card";\n\nexport function BookmarkDemo() {\n  return <BookmarkLinkCard title="Designing Fluid Interfaces" url="https://boseui.site" />;\n}`,
};

export default BookmarkLinkCardMeta;
