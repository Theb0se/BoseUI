import type { PulseComponentMeta } from "../../types/component";

export const MasonryLightboxGridMeta: PulseComponentMeta = {
  title: "Masonry Lightbox Grid",
  description:
    "Filterable masonry gallery with Framer Motion layout projection between categories and a smooth lightbox dialog with Escape dismissal.",
  tagline: "Filterable masonry grid with layout transitions and lightbox preview.",
  category: "Gallery",
  badges: ["New", "Gallery", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "masonry lightbox react",
    "filterable gallery framer motion",
    "layout grid animation",
    "tailwind gallery",
  ],
  features: [
    "Category filter tabs with shared layoutId pill and animated grid reflow.",
    "Click any tile to open a crisp lightbox modal; press Escape or click backdrop to close.",
    "Works out of the box with zero external image dependencies.",
  ],
  accessibility: [
    "Uses role='tablist' / role='tab' for category filters and role='dialog' aria-modal for the lightbox.",
    "Closes cleanly on Escape and respects prefers-reduced-motion.",
  ],
  props: [
    { name: "items", type: "MasonryItem[]", description: "Array of gallery items ({ id, title, category, subtitle, aspect, accent })." },
    { name: "className", type: "string", description: "Optional Tailwind classes for the container." },
  ],
  usageCode: `import { MasonryLightboxGrid } from "@/components/ui/masonry-lightbox-grid";

export function GalleryExample() {
  return <MasonryLightboxGrid />;
}`,
};

export default MasonryLightboxGridMeta;
