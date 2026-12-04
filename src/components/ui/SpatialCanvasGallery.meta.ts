import type { PulseComponentMeta } from "../../types/component";

export const SpatialCanvasGalleryMeta: PulseComponentMeta = {
  title: "Spatial Canvas Gallery",
  description:
    "Infinite 2D pan-and-zoom moodboard canvas with deterministic spatial placement, spring camera focus, and a live corner minimap.",
  tagline: "Draggable 2D moodboard canvas with spring camera focus and minimap.",
  category: "Gallery",
  badges: ["Canvas", "Pan & Zoom", "Minimap", "Spring"],
  createdAt: "2026-12-04",
  featured: true,
  keywords: [
    "spatial canvas gallery",
    "infinite moodboard",
    "pan and zoom gallery",
    "framer motion canvas",
    "minimap gallery",
  ],
  features: [
    "Pointer-driven 2D panning and wheel/button zoom from 45% to 220%.",
    "Click any frame to smoothly animate the camera to center it with spring physics.",
    "Live corner minimap showing frame positions and the current viewport frame.",
    "Deterministic fallback layout when explicit x/y coordinates are omitted.",
  ],
  accessibility: [
    "Keyboard shortcuts for zooming (+ / -), resetting view (0), and clearing focus (Escape).",
    "Every frame is a native <button> with descriptive aria-label.",
    "Respects prefers-reduced-motion by disabling spring camera flights.",
  ],
  props: [
    {
      name: "items",
      type: "SpatialCanvasItem[]",
      required: true,
      description: "Array of frames with src, alt, width, height, and optional x/y coordinates.",
    },
    {
      name: "height",
      type: "number",
      default: "540",
      description: "Height of the canvas viewport in pixels.",
    },
    {
      name: "initialZoom",
      type: "number",
      default: "0.85",
      description: "Initial zoom scale on mount and reset.",
    },
    {
      name: "showMinimap",
      type: "boolean",
      default: "true",
      description: "Shows or hides the corner minimap overlay.",
    },
    {
      name: "onSelect",
      type: "(item: SpatialCanvasItem | null) => void",
      description: "Callback fired when a frame is focused or cleared.",
    },
    {
      name: "className",
      type: "string",
      description: "Optional class name applied to the canvas container.",
    },
  ],
  usageCode: `import { SpatialCanvasGallery } from "@/components/ui/spatial-canvas-gallery";

export function Example() {
  return <SpatialCanvasGallery items={items} height={520} />;
}`,
};

export default SpatialCanvasGalleryMeta;
