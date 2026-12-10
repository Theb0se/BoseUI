import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Image Frame",
  description:
    "Animated image frame component with 6 distinct frame designs (Gallery, Polaroid, Browser, Viewfinder, Film Slide, and Floating) powered by Framer Motion springs and Tailwind CSS.",
  tagline: "Six animated photographic and UI image frames with spring hover physics.",
  category: "Mockups",
  badges: ["Framer Motion", "Tailwind CSS", "6 Variants", "Reduced Motion"],
  createdAt: "2026-12-10",
  keywords: [
    "react image frame component",
    "polaroid frame react",
    "browser frame mockup react",
    "camera viewfinder frame",
    "35mm film slide frame",
    "framer motion image card",
  ],
  features: [
    "Six curated frame designs: Gallery mat, Polaroid print, Browser window, Camera Viewfinder, 35mm Film Slide, and Floating depth frame",
    "Interactive variant switcher when rendered in showcase mode, or single-frame mode via variant prop",
    "Tunable spring stiffness and damping props for hover lift, straighten, bracket lock, and layer separation",
    "Respects prefers-reduced-motion by disabling spring transforms and entrance slides",
  ],
  accessibility: [
    "Uses semantic figure and figcaption elements with required alt text support",
    "Decorative brackets, sprocket holes, and depth layers are marked aria-hidden",
  ],
  props: [
    {
      name: "src",
      type: "string",
      description: "Image URL rendered inside the frame.",
    },
    {
      name: "alt",
      type: "string",
      default: '"Golden hour alpine valley with mist over pine forest"',
      description: "Accessible description for the framed image.",
    },
    {
      name: "variant",
      type: '"gallery" | "polaroid" | "browser" | "viewfinder" | "slide" | "floating"',
      default: '"gallery"',
      description: "Selects one of the six animated frame designs.",
    },
    {
      name: "caption",
      type: "string",
      description: "Primary caption or URL displayed in the frame.",
    },
    {
      name: "subtitle",
      type: "string",
      description: "Secondary metadata such as date, focal length, or frame number.",
    },
    {
      name: "aspectRatio",
      type: '"4/3" | "16/9" | "1/1" | "3/4"',
      default: '"4/3"',
      description: "Aspect ratio of the inner image viewport.",
    },
    {
      name: "stiffness",
      type: "number",
      default: "340",
      description: "Framer Motion spring stiffness for hover and reveal transitions.",
    },
    {
      name: "damping",
      type: "number",
      default: "26",
      description: "Framer Motion spring damping for hover and reveal transitions.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the frame container.",
    },
  ],
  usageCode: `import { ImageFrame } from "@/components/ui/image-frame";

export default function ImageFrameDemo() {
  return (
    <ImageFrame
      src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=960&q=80"
      alt="Alpine valley at dawn"
      variant="polaroid"
      caption="First light over the ridge"
      subtitle="OCT 2026 · 600 FILM"
    />
  );
}
`,
};
