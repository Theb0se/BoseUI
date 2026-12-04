import type { PulseComponentMeta } from "../../types/component";

export const StackDeckGalleryMeta: PulseComponentMeta = {
  title: "Stack Deck Gallery",
  description:
    "Tactile overlapping photo pile with velocity-based flick gestures, natural tilt offsets, and a shared-layout Spread Grid toggle.",
  tagline: "Flickable photo stack with spring physics and spread-grid morphing.",
  category: "Gallery",
  badges: ["Stack", "Drag Gestures", "Shared Layout", "Spring"],
  createdAt: "2026-12-04",
  featured: false,
  keywords: [
    "stack deck gallery",
    "photo pile",
    "tinder card gallery",
    "polaroid stack",
    "framer motion stack",
  ],
  features: [
    "Drag or flick the top card left/right with velocity thresholds to cycle through the deck.",
    "Layered depth scaling and deterministic rotation offsets on underlying cards.",
    "One-click Spread toggle morphs cards smoothly into a responsive grid via LayoutGroup.",
  ],
  accessibility: [
    "Supports ArrowLeft / ArrowRight keyboard navigation.",
    "Includes an aria-live='polite' region announcing the active card index and alt text.",
    "Respects prefers-reduced-motion by disabling tilt and spring flights.",
  ],
  props: [
    {
      name: "items",
      type: "StackDeckItem[]",
      required: true,
      description: "Array of cards with id, src, alt, width, height, and optional title/caption.",
    },
    {
      name: "defaultView",
      type: '"deck" | "spread"',
      default: '"deck"',
      description: "Initial presentation mode.",
    },
    {
      name: "onActiveChange",
      type: "(item: StackDeckItem, index: number) => void",
      description: "Callback fired when the active top card changes.",
    },
    {
      name: "className",
      type: "string",
      description: "Optional container class name.",
    },
  ],
  usageCode: `import { StackDeckGallery } from "@/components/ui/stack-deck-gallery";

export function Example() {
  return <StackDeckGallery items={items} />;
}`,
};

export default StackDeckGalleryMeta;
