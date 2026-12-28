import type { PulseComponentMeta } from "../../types/component";

export const CitationFootnotePopoverMeta: PulseComponentMeta = {
  title: "Citation Footnote Popover",
  description:
    "Inline superscript citation markers that open a spring-animated source card showing the domain, title, and highlighted excerpt.",
  tagline: "Inline citation markers with spring source preview popovers.",
  category: "Overlays",
  badges: ["New", "AI UI", "Overlays", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "citation popover react",
    "ai footnote component",
    "source preview tooltip",
    "framer motion citation",
  ],
  features: [
    "Inline superscript markers stay crisp with the surrounding reading measure.",
    "Popovers animate in smoothly and highlight the quoted source excerpt.",
    "Supports Escape and outside-click dismissal with optional external source links.",
  ],
  accessibility: [
    "Exposes aria-expanded and descriptive citation labels on each marker button.",
    "Honors prefers-reduced-motion on popover entrance and exit.",
  ],
  props: [
    { name: "sources", type: "CitationSource[]", description: "List of citation objects ({ id, title, domain, excerpt, href })." },
    { name: "className", type: "string", description: "Additional Tailwind classes." },
  ],
  usageCode: `import { CitationFootnotePopover } from "@/components/ui/citation-footnote-popover";

export function AnswerWithSources() {
  return <CitationFootnotePopover />;
}`,
};

export default CitationFootnotePopoverMeta;
