import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Silk Background",
  description:
    "Molten WebGL silk shader background with domain-warped folds, upper-right directional lighting, ordered dithering to prevent banding, and optional SVG film grain.",
  tagline: "Molten WebGL silk folds with ordered dithering and optional film grain.",
  category: "Backgrounds",
  badges: ["WebGL", "Shader", "Background", "Reduced Motion"],
  createdAt: "2026-12-10",
  keywords: [
    "react silk background",
    "webgl silk shader",
    "molten gradient background",
    "animated webgl background",
    "react shader component",
    "film grain background",
    "tailwind webgl background",
  ],
  features: [
    "Real-time WebGL fragment shader rendering smooth domain-warped silk folds with upper-right lighting",
    "Per-pixel ordered dithering eliminates gradient banding across dark tonal ranges",
    "Smooth color interpolation when palette props or CSS variables (--silk-hue-deep, --silk-hue-800, --silk-accent, --silk-hue-200) change",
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
        "Controls animation velocity. Still draws a single frame and stops.",
    },
    {
      name: "grain",
      type: "boolean",
      default: "true",
      description: "Adds a fine SVG fractalNoise film grain overlay over the silk.",
    },
    {
      name: "colors",
      type: "[string, string, string, string]",
      default: '["#070709", "#18181b", "#52525b", "#e4e4e7"]',
      description:
        "Four-stop palette [deep, mid, accent, highlight] in any valid CSS color format.",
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
  usageCode: `import { SilkBackground } from "@/components/ui/silk-background";

export default function SilkBackgroundDemo() {
  return (
    <SilkBackground speed="slow" grain className="min-h-[420px]">
      <div className="max-w-md space-y-2 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white">
          Molten Silk
        </h2>
        <p className="text-sm text-white/70">
          Hardware-accelerated WebGL folds with zero gradient banding.
        </p>
      </div>
    </SilkBackground>
  );
}
`,
};
