import type { PulseComponentMeta } from "../../types/component";

export const AnimatedGalleryMeta: PulseComponentMeta = {
  title: "Animated Gallery",
  description:
    "Scroll-triggered multi-layout gallery (Masonry, Bento, Uniform Grid, Justified Rows) with shared-element lightbox, gesture navigation, zoom/pan, and full keyboard accessibility.",
  tagline:
    "Multi-layout scroll gallery with physical shared-element lightbox transitions.",
  category: "Gallery",
  badges: ["Shared Layout", "Lightbox", "Masonry", "Gestures"],
  createdAt: "2026-12-03",
  featured: true,
  keywords: [
    "animated gallery",
    "masonry gallery",
    "bento grid",
    "justified gallery",
    "lightbox",
    "framer motion layoutId",
    "scroll reveal gallery",
  ],
  features: [
    "Four runtime-switchable layouts (Masonry, Bento, Uniform Grid, Justified Rows) with spring-animated tile glides.",
    "Scroll-triggered entrance with viewport stagger, blur-up decode transition, and optional scroll parallax.",
    "Shared-element lightbox (LayoutGroup-scoped layoutId) with direction-aware cross-slide, horizontal swipe, drag-to-dismiss, double-tap/wheel zoom, and optional filmstrip.",
    "SSR-safe deterministic initial render with ResizeObserver layout memoization and IntersectionObserver infinite scroll sentinel.",
  ],
  accessibility: [
    "Every tile is a native <button> with descriptive aria-label ('Open image: {alt}').",
    "Lightbox implements role='dialog', aria-modal='true', focus trap, initial focus on close, and focus restoration to the originating tile.",
    "Includes an aria-live='polite' region announcing 'Image X of Y: {alt}' and full keyboard navigation (ArrowLeft, ArrowRight, Home, End, Escape).",
    "Respects prefers-reduced-motion by disabling stagger, parallax, and spring flights in favor of a 200ms crossfade.",
  ],
  props: [
    {
      name: "items",
      type: "GalleryItem[]",
      required: true,
      description:
        "Array of gallery items. Requires id, src, alt, width, and height; supports optional thumbSrc, title, caption, and blurDataURL.",
    },
    {
      name: "layout",
      type: '"masonry" | "bento" | "uniform" | "justified"',
      default: '"masonry"',
      description: "Controlled grid layout mode. Omit to use the built-in switcher state.",
    },
    {
      name: "columns",
      type: "number | { base?: number; sm?: number; md?: number; lg?: number }",
      default: "{ base: 2, sm: 2, md: 3, lg: 4 }",
      description: "Column count or responsive breakpoint map for Masonry, Bento, and Uniform layouts.",
    },
    {
      name: "gap",
      type: "number",
      default: "12",
      description: "Spacing in pixels between gallery tiles.",
    },
    {
      name: "radius",
      type: "number",
      default: "16",
      description: "Border radius in pixels applied to each tile.",
    },
    {
      name: "showCaptions",
      type: '"hover" | "always" | "never"',
      default: '"hover"',
      description: "Controls when tile titles and captions are displayed.",
    },
    {
      name: "parallax",
      type: "boolean",
      default: "false",
      description: "Enables subtle vertical scroll parallax (±6%) inside each tile.",
    },
    {
      name: "filmstrip",
      type: "boolean",
      default: "false",
      description: "Displays an auto-scrolling thumbnail strip at the bottom of the lightbox.",
    },
    {
      name: "defaultOpenId",
      type: "string",
      description: "Item ID to open immediately in the lightbox on mount.",
    },
    {
      name: "onOpen",
      type: "(item: GalleryItem) => void",
      description: "Callback fired when a tile is opened in the lightbox.",
    },
    {
      name: "onClose",
      type: "() => void",
      description: "Callback fired when the lightbox closes.",
    },
    {
      name: "onLoadMore",
      type: "() => void",
      description: "Callback triggered by an IntersectionObserver sentinel near the bottom for pagination.",
    },
    {
      name: "showLayoutSwitcher",
      type: "boolean",
      default: "true",
      description: "Shows or hides the segmented layout switcher bar above the grid.",
    },
    {
      name: "onLayoutChange",
      type: "(layout: GalleryLayoutMode) => void",
      description: "Callback fired when the user switches layout modes.",
    },
    {
      name: "className",
      type: "string",
      description: "Optional class name applied to the outer gallery container.",
    },
  ],
  usageCode: `import { AnimatedGallery, type GalleryItem } from "@/components/ui/animated-gallery";

const items: GalleryItem[] = [
  {
    id: "alpine",
    src: "/images/alpine-full.jpg",
    thumbSrc: "/images/alpine-thumb.jpg",
    alt: "Alpine ridge at dawn",
    width: 1600,
    height: 1067,
    title: "Alpine Ridge",
    caption: "First light above 3,000m",
  },
];

export function Example() {
  return (
    <AnimatedGallery
      items={items}
      layout="masonry"
      gap={12}
      radius={16}
      filmstrip
    />
  );
}`,
};

export default AnimatedGalleryMeta;
