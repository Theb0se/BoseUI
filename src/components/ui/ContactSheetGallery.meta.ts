import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Contact Sheet Gallery",
  description:
    "35mm photographer's contact sheet gallery with numbered film frames, animated red grease-pencil crop marks, and a keyboard-navigable lightbox loupe.",
  tagline: "35mm film contact sheet with animated grease-pencil picks and lightbox.",
  category: "Mockups",
  badges: ["Framer Motion", "Tailwind CSS", "Gallery", "Keyboard Nav"],
  createdAt: "2026-12-10",
  keywords: [
    "react contact sheet gallery",
    "35mm film gallery react",
    "photo selection grid react",
    "lightbox gallery framer motion",
    "photography portfolio react component",
  ],
  features: [
    "Numbered 35mm contact sheet grid with customizable film stock header",
    "Animated SVG grease-pencil selection border using Framer Motion pathLength",
    "Spring-animated lightbox modal with Escape, ArrowLeft, and ArrowRight keyboard navigation",
    "Respects prefers-reduced-motion across selection strokes and modal transitions",
  ],
  accessibility: [
    "Lightbox uses role='dialog' and aria-modal='true' with keyboard navigation",
    "Selection buttons expose aria-pressed state and descriptive frame labels",
  ],
  props: [
    {
      name: "frames",
      type: "ContactSheetFrame[]",
      description: "Array of frames ({ id, frameNumber, src, alt, caption }).",
    },
    {
      name: "filmStock",
      type: "string",
      default: '"KODAK TRI-X 400 · ROLL 14"',
      description: "Film stock identifier displayed in the top sheet header.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the outer sheet.",
    },
  ],
  usageCode: `import { ContactSheetGallery } from "@/components/ui/contact-sheet-gallery";

export default function ContactSheetGalleryDemo() {
  return <ContactSheetGallery filmStock="ILFORD HP5 · ROLL 08" />;
}
`,
};
