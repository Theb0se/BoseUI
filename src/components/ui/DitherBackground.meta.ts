import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Dither Background",
  description:
    "Four-tone WebGL ordered Bayer dither background with drifting FBM light, crisp 3px pixelated cells, and optional SVG film grain.",
  tagline: "Four-tone ordered Bayer dither shader with drifting FBM light.",
  category: "Backgrounds",
  badges: ["WebGL", "Shader", "Bayer Dither", "Reduced Motion"],
  createdAt: "2026-12-10",
  keywords: [
    "react dither background",
    "bayer dither shader react",
    "ordered dither webgl background",
    "retro print gradient react",
    "pixelated shader background",
    "fbm dither component",
    "tailwind webgl background",
  ],
  features: [
    "Real-time WebGL 8x8 ordered Bayer dither shader stepping smoothly across four flat tonal stops",
    "Stationary pixel-locked dither grid (image-rendering: pixelated) so texture stays crisp while only the FBM light field drifts",
    "Configurable cellSize, speed, grain, and four-stop color palette with smooth color interpolation",
    "Automatically pauses off-screen via IntersectionObserver, on hidden tabs, and holds still under prefers-reduced-motion",
  ],
  accessibility: [
    "Respects prefers-reduced-motion: reduce by holding a single still frame instead of animating",
    "Canvas and SVG grain layers are marked aria-hidden so screen readers only announce foreground content",
  ],
  props: [
    {
      name: "speed",
      type: '"still" | "slow" | "medium"',
      default: '"slow"',
      description:
        "Controls light-drift velocity. Still draws a single frame and stops.",
    },
    {
      name: "grain",
      type: "boolean",
      default: "false",
      description: "Adds a fine SVG fractalNoise film grain overlay over the dither.",
    },
    {
      name: "cellSize",
      type: "number",
      default: "3",
      description: "Size of each ordered dither cell in CSS pixels (1 to 12).",
    },
    {
      name: "colors",
      type: "[string, string, string, string]",
      default: '["#070709", "#18181b", "#52525b", "#e4e4e7"]',
      description:
        "Four-stop flat tonal palette [deep, dark, accent, highlight] in any valid CSS color format.",
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: "Optional foreground UI rendered centered above the WebGL canvas.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the root container.",
    },
  ],
  usageCode: `import { DitherBackground } from "@/components/ui/dither-background";

export default function DitherBackgroundDemo() {
  return (
    <DitherBackground speed="slow" cellSize={3} className="min-h-[420px]">
      <div className="max-w-md space-y-2 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white">
          Ordered Dither
        </h2>
        <p className="text-sm text-white/70">
          Four flat tones blended by a stationary 8x8 Bayer matrix.
        </p>
      </div>
    </DitherBackground>
  );
}
`,
};
