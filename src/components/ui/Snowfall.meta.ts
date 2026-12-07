import type { PulseComponentMeta } from "../../types/component";

export const SnowfallMeta: PulseComponentMeta = {
  title: "Snowfall",
  description:
    "HiDPI Canvas 2D snowfall simulation with fine micro-flakes, pitch-black or transparent backdrop support, and a multi-layered snow ground accumulation drift along the bottom edge.",
  tagline: "Crisp micro-flake snowfall with black/transparent backdrop and snow ground.",
  category: "Backgrounds",
  badges: ["Updated", "Weather UI", "Canvas 2D"],
  createdAt: "2026-10-08",
  featured: false,
  keywords: [
    "snowfall background",
    "winter snow canvas",
    "falling snow animation",
    "snow ground",
    "transparent snowfall",
    "weather effect",
  ],
  features: [
    "Crisp HiDPI micro-flakes (0.45px to 2.2px default radius) coupled to Z-depth velocity and opacity.",
    "Pitch-black default backdrop with optional transparent mode for overlaying on any hero or page.",
    "Multi-layered organic snow ground drift along the bottom edge where falling flakes settle.",
    "Respects prefers-reduced-motion and adapts cleanly with ResizeObserver.",
  ],
  accessibility: [
    "Marks the <canvas> layer with aria-hidden='true'.",
    "Renders no intrusive overlay text by default unless children are provided.",
    "Respects prefers-reduced-motion by rendering a static snowfall frame.",
  ],
  props: [
    {
      name: "flakeCount",
      type: "number",
      default: "140",
      description: "Number of snowflakes rendered on the canvas.",
    },
    {
      name: "speed",
      type: "number",
      default: "1",
      description: "Vertical fall speed multiplier.",
    },
    {
      name: "wind",
      type: "number",
      default: "0.3",
      description: "Horizontal wind velocity factor (-2 to 2).",
    },
    {
      name: "maxSize",
      type: "number",
      default: "2.2",
      description: "Maximum snowflake radius in pixels.",
    },
    {
      name: "transparent",
      type: "boolean",
      default: "false",
      description: "Use a transparent background instead of solid black.",
    },
    {
      name: "showGround",
      type: "boolean",
      default: "true",
      description: "Render the layered snow ground drift along the bottom.",
    },
    {
      name: "groundHeight",
      type: "number",
      default: "44",
      description: "Base height in pixels of the bottom snow ground.",
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: "Optional foreground content rendered above the snowfall.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the container.",
    },
  ],
  usageCode: `import { Snowfall } from "@/components/ui/snowfall";

export function Example() {
  return (
    <Snowfall
      flakeCount={140}
      maxSize={2.2}
      showGround
      transparent={false}
    />
  );
}`,
};

export default SnowfallMeta;
