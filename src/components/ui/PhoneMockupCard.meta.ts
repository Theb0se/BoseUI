import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Phone Mockup Card",
  description:
    "Precision mobile device hardware mockup built to 70.6 × 146.6 mm proportions with 6 anodized chassis finishes, cropped-viewport mode, glass sheen, and an interactive Dynamic Island.",
  tagline: "Anodized mobile hardware frame with interactive Dynamic Island and crop ratio.",
  category: "Mockups",
  badges: ["New", "Mockup", "Device"],
  createdAt: "2026-12-14",
  featured: true,
  keywords: [
    "iphone mockup",
    "phone frame",
    "mobile mockup",
    "device frame",
    "dynamic island",
    "mockup",
  ],
  features: [
    "Accurate 70.6 × 146.6 mm proportions with side action, volume, and power buttons",
    "Six anodized chassis finishes: titanium, obsidian, white, orange, purple, cherry",
    "Spring-animated expandable Dynamic Island and optional laminated glass reflection",
    "Supports visibleRatio top-crop mode and renders a default studio screen if children are omitted",
  ],
  accessibility: [
    "Decorative hardware buttons, speaker slit, glare overlay, and home bar carry aria-hidden='true'",
    "Interactive Dynamic Island button provides aria-label, aria-expanded, and keyboard focus ring",
    "Respects prefers-reduced-motion across island expansion transitions",
  ],
  props: [
    {
      name: "variant",
      type: '"titanium" | "obsidian" | "white" | "orange" | "purple" | "cherry"',
      default: '"titanium"',
      description: "Anodized aluminum/titanium chassis finish color.",
    },
    {
      name: "visibleRatio",
      type: "number",
      default: "1",
      description: "Fraction of phone height shown (0.25–1) for hero partial-device crops.",
    },
    {
      name: "showDynamicIsland",
      type: "boolean",
      default: "true",
      description: "Whether the Dynamic Island pill and front lens are rendered.",
    },
    {
      name: "interactiveIsland",
      type: "boolean",
      default: "true",
      description: "Allows clicking the Dynamic Island pill to toggle live activity view.",
    },
    {
      name: "glare",
      type: "boolean",
      default: "true",
      description: "Adds a subtle laminated glass diagonal sheen across the screen.",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "Custom mobile UI rendered inside the screen viewport.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional Tailwind classes merged onto the chassis root.",
    },
  ],
  usageCode: `import { PhoneMockupCard } from "@/components/ui/phone-mockup-card";

export function MobileShowcase() {
  return (
    <PhoneMockupCard variant="titanium" visibleRatio={1}>
      <div className="p-5 pt-14 text-sm font-medium">Hello from mobile</div>
    </PhoneMockupCard>
  );
}`,
};
