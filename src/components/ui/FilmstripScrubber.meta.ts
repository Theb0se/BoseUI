import type { PulseComponentMeta } from "../../types/component";

export const FilmstripScrubberMeta: PulseComponentMeta = {
  title: "Filmstrip Scrubber",
  description:
    "Interactive frame viewer with a thumbnail strip and spring-damped active frame window supporting click, button, and arrow-key scrubbing.",
  tagline: "Frame viewer with a spring-animated thumbnail scrubber rail.",
  category: "Gallery",
  badges: ["New", "Gallery", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "filmstrip scrubber react",
    "frame viewer framer motion",
    "thumbnail scrubber gallery",
    "tailwind media scrubber",
  ],
  features: [
    "Shared layoutId selection window glides between thumbnail frames.",
    "Crossfades active frame stage with subtle scale easing and timestamps.",
    "Supports ArrowLeft, ArrowRight, Home, End, and previous/next buttons.",
  ],
  accessibility: [
    "Exposes role='tablist' and role='tab' with aria-selected state.",
    "Respects prefers-reduced-motion on both frame transitions and window movement.",
  ],
  props: [
    { name: "frames", type: "FilmstripFrame[]", description: "List of frame definitions ({ id, label, timestamp, caption, tone })." },
    { name: "defaultIndex", type: "number", default: "0", description: "Initial active frame index." },
    { name: "onIndexChange", type: "(index: number) => void", description: "Called when the selected frame changes." },
  ],
  usageCode: `import { FilmstripScrubber } from "@/components/ui/filmstrip-scrubber";

export function KeyframePreview() {
  return <FilmstripScrubber defaultIndex={2} />;
}`,
};

export default FilmstripScrubberMeta;
