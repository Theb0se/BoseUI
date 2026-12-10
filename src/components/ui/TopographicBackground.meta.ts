import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Topographic Background",
  description:
    "Animated Canvas 2D topographic contour background rendered with marching-squares iso-lines, drifting elevation noise, and pointer-proximity deflection.",
  tagline: "Drifting topographic elevation contours with subtle pointer deflection.",
  category: "Backgrounds",
  badges: ["Canvas 2D", "Procedural", "Interactive", "Reduced Motion"],
  createdAt: "2026-12-10",
  keywords: [
    "react topographic background",
    "contour line animation react",
    "marching squares canvas background",
    "elevation map background",
    "animated terrain lines react",
  ],
  features: [
    "Real-time marching-squares iso-contour generator on HTML5 Canvas 2D",
    "Subtle pointer-proximity elevation ripple that bends contour lines near the cursor",
    "Configurable speed, contour band count, lineColor, and backgroundColor",
    "Automatically pauses off-screen and holds a single frame under prefers-reduced-motion",
  ],
  accessibility: [
    "Respects prefers-reduced-motion: reduce by freezing drift velocity",
    "Canvas layer is marked aria-hidden so screen readers focus on foreground content",
  ],
  props: [
    {
      name: "speed",
      type: '"still" | "slow" | "medium"',
      default: '"slow"',
      description: "Controls contour drift speed. Still renders a single frame.",
    },
    {
      name: "levels",
      type: "number",
      default: "9",
      description: "Number of elevation contour bands (4 to 14).",
    },
    {
      name: "lineColor",
      type: "string",
      default: '"rgba(255, 255, 255, 0.16)"',
      description: "Stroke color for the contour lines.",
    },
    {
      name: "backgroundColor",
      type: "string",
      default: '"#08080a"',
      description: "Background color behind the contour field.",
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: "Optional foreground UI rendered centered above the canvas.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the root container.",
    },
  ],
  usageCode: `import { TopographicBackground } from "@/components/ui/topographic-background";

export default function TopographicBackgroundDemo() {
  return (
    <TopographicBackground speed="slow" levels={9}>
      <div className="max-w-md space-y-2 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white">
          Mapped in real time.
        </h2>
        <p className="text-sm text-white/70">
          Procedural elevation contours with pointer deflection.
        </p>
      </div>
    </TopographicBackground>
  );
}
`,
};
