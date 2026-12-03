import type { PulseComponentMeta } from "../../types/component";

export const AIImageSparkMeta: PulseComponentMeta = {
  title: "AI Image Spark",
  description:
    "Particle-ignition reveal component for AI-generated images. Renders a jittered field of twinkling dots while the model works, samples the incoming image's RGB cells, ignites particles in an organic flickering wave, and crossfades to the sharp photograph.",
  tagline:
    "Twinkling starfield that ignites in a flickering color wave to reveal AI images.",
  category: "Motion",
  badges: ["New", "AI", "Canvas", "Image"],
  createdAt: "2026-12-02",
  featured: true,
  keywords: [
    "ai image spark",
    "ai image generation",
    "particle reveal",
    "image loader",
    "canvas 2d",
    "flicker reveal",
  ],
  features: [
    "Typed-array-backed particle engine with zero per-frame object allocations.",
    "Direct Uint32Array ImageData rendering with integer pixel snapping and pixelated crispness.",
    "Object-fit cover cell sampling with Rec. 709 contrast stretch and CORS synthetic fallback.",
    "Organic reveal wave (70% radial/focal distance + 30% seeded noise) with per-particle 3–5 blink ignition.",
    "Automatic IntersectionObserver and document.hidden pausing with zero-jump delta-time clamping.",
  ],
  accessibility: [
    "Canvas is marked aria-hidden while the revealed <img> carries alt text once visible.",
    "Exposes aria-busy during generation/reveal and a polite aria-live status region.",
    "Honors prefers-reduced-motion with a calm pulse and 300ms crossfade.",
    "Provides an accessible role=\"alert\" error state with a Try again button.",
  ],
  props: [
    {
      name: "src",
      type: "string | null",
      default: "null",
      description:
        "Image URL to reveal. Empty or null keeps the particle field in the idle twinkle state.",
    },
    {
      name: "alt",
      type: "string",
      required: true,
      description: "Accessible alt text applied to the image once visible.",
    },
    {
      name: "generating",
      type: "boolean",
      default: "false",
      description:
        "Explicitly indicates model generation is in progress (keeps the Generating pill visible).",
    },
    {
      name: "aspectRatio",
      type: "number",
      default: "1",
      description: "Container aspect ratio (width / height).",
    },
    {
      name: "prompt",
      type: "string",
      description: "Optional prompt caption displayed beneath the frame.",
    },
    {
      name: "cellSize",
      type: "number",
      default: "auto (4–6)",
      description:
        "Grid cell size in CSS pixels. Automatically chosen from container size if omitted.",
    },
    {
      name: "density",
      type: "number",
      default: "1",
      description: "Idle particle density multiplier (0.5 to 2).",
    },
    {
      name: "origin",
      type: '"center" | "top-left" | "random" | { x: number; y: number }',
      default: '"center"',
      description: "Focus point for the reveal wave.",
    },
    {
      name: "duration",
      type: "number",
      default: "3",
      description: "Full reveal duration in seconds.",
    },
    {
      name: "twinkle",
      type: "number",
      default: "0.85",
      description: "Idle twinkle intensity from 0 to 1.",
    },
    {
      name: "colors",
      type: "string[]",
      description:
        "Optional hex color palette for idle particles; defaults to monochrome (white in dark mode, black in light mode).",
    },
    {
      name: "crossOrigin",
      type: '"" | "anonymous" | "use-credentials"',
      default: '"anonymous"',
      description: "CORS mode for image pixel sampling.",
    },
    {
      name: "seed",
      type: "number",
      default: "1337",
      description: "Deterministic PRNG seed for SSR-safe particle layout.",
    },
    {
      name: "onReveal",
      type: "() => void",
      description: "Callback fired once the final sharp image has resolved.",
    },
    {
      name: "onImageError",
      type: "(error: Error) => void",
      description: "Callback fired when the image fails to load.",
    },
  ],
  usageCode: `import { useRef, useState } from "react";
import { AIImageSpark, type AIImageSparkHandle } from "@/components/ui/AIImageSpark";

export function Example() {
  const ref = useRef<AIImageSparkHandle>(null);
  const [src, setSrc] = useState<string | null>(null);

  return (
    <AIImageSpark
      ref={ref}
      src={src}
      alt="Iridescent abstract waves"
      generating={!src}
      prompt="iridescent liquid glass waves, studio rim light"
      origin="center"
      duration={3}
    />
  );
}`,
};

export default AIImageSparkMeta;
