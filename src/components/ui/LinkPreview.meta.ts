import type { PulseComponentMeta } from "../../types/component";

export const LinkPreviewMeta: PulseComponentMeta = {
  title: "Link Preview",
  description:
    "Interactive inline link component that renders a label from `name` and `url`, opening a spring-animated mini browser window popup on hover or focus to preview the destination URL.",
  tagline: "Hover-triggered mini browser window preview for inline links.",
  category: "Overlays",
  badges: ["New", "Hover", "Popover", "Spring"],
  createdAt: "2026-12-01",
  featured: true,
  keywords: [
    "link preview",
    "url preview",
    "hover card",
    "website preview",
    "tooltip preview",
    "mini browser",
    "link popover",
  ],
  features: [
    "Takes `name` and `url` props and renders an accessible inline anchor link.",
    "Opens a floating mini browser window popup with domain chrome bar on hover or keyboard focus.",
    "Automatically fetches a live webpage screenshot preview or accepts a custom static `imageSrc`.",
    "Supports optional scaled `iframe` preview mode for embeddable URLs.",
    "Includes subtle cursor-follow spring physics, hover-intent open/close delays, and an automatic favicon fallback card if a preview image fails to load.",
  ],
  accessibility: [
    "Opens on keyboard focus as well as pointer hover, and closes immediately on Escape.",
    "Uses `role='tooltip'` on the floating preview and keeps the primary anchor cleanly focusable.",
    "Respects `prefers-reduced-motion` by disabling spring transitions and horizontal cursor tracking.",
  ],
  props: [
    {
      name: "name",
      type: "string",
      default: '"BoseUI"',
      description: "Display text rendered inline as the clickable link.",
    },
    {
      name: "url",
      type: "string",
      default: '"https://boseui.com"',
      description: "Destination URL to navigate to and preview in the popup window.",
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: "Optional custom link content overriding `name`.",
    },
    {
      name: "imageSrc",
      type: "string",
      description:
        "Optional static screenshot or image URL to display instead of fetching an automatic URL preview.",
    },
    {
      name: "previewMode",
      type: '"screenshot" | "iframe"',
      default: '"screenshot"',
      description:
        "How the preview viewport renders the URL: automatic screenshot or scaled live iframe.",
    },
    {
      name: "width",
      type: "number",
      default: "248",
      description: "Width of the preview viewport in pixels.",
    },
    {
      name: "height",
      type: "number",
      default: "148",
      description: "Height of the preview viewport in pixels.",
    },
    {
      name: "side",
      type: '"top" | "bottom"',
      default: '"top"',
      description: "Whether the preview window opens above or below the link.",
    },
    {
      name: "openDelay",
      type: "number",
      default: "100",
      description: "Hover delay in milliseconds before opening the preview popup.",
    },
    {
      name: "closeDelay",
      type: "number",
      default: "160",
      description: "Delay in milliseconds before closing after the pointer leaves.",
    },
    {
      name: "showChrome",
      type: "boolean",
      default: "true",
      description: "Shows the mini browser window header with traffic-light dots and domain.",
    },
    {
      name: "target",
      type: '"_blank" | "_self" | "_parent" | "_top"',
      default: '"_blank"',
      description: "Anchor target attribute when the link is clicked.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the link trigger.",
    },
    {
      name: "popupClassName",
      type: "string",
      description: "Additional Tailwind CSS classes for the floating preview window.",
    },
  ],
  usageCode: `import { LinkPreview } from "@/components/ui/link-preview";

export function Example() {
  return (
    <p className="text-sm text-neutral-600 dark:text-neutral-300">
      Build kinetic interfaces with{" "}
      <LinkPreview name="Vercel" url="https://vercel.com" /> and{" "}
      <LinkPreview name="Framer Motion" url="https://www.framer.com/motion" />.
    </p>
  );
}`,
};

export default LinkPreviewMeta;
