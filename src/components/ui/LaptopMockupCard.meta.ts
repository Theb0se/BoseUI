import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Laptop Mockup Card",
  description:
    "Responsive aluminum laptop hardware frame with 10 anodized finishes, recessed webcam notch, laminated glass sheen, and a machined base deck with finger scoop.",
  tagline: "Precision desktop laptop frame in 10 anodized finishes.",
  category: "Mockups",
  badges: ["New", "Mockup", "Device"],
  createdAt: "2026-12-14",
  featured: true,
  keywords: [
    "laptop mockup",
    "macbook frame",
    "desktop mockup",
    "device frame",
    "showcase",
    "mockup",
  ],
  features: [
    "Ten machined finish presets: gray, titanium, white, purple, orange, cherry, midnight, starlight, skyBlue, gold",
    "Responsive 280px mobile to 384px desktop screen lid paired with a proportional aluminum deck",
    "Optional centered optical webcam notch, glass reflection overlay, and hinge crease detail",
    "Renders an interactive BoseUI studio screen when children are omitted",
  ],
  accessibility: [
    "Decorative notch, webcam dot, glare overlay, and base scoop carry aria-hidden='true'",
    "Default studio switcher controls provide aria-pressed and keyboard focus rings",
    "High contrast screen interior across light and dark page themes",
  ],
  props: [
    {
      name: "variant",
      type: '"gray" | "titanium" | "white" | "purple" | "orange" | "cherry" | "midnight" | "starlight" | "skyBlue" | "gold"',
      default: '"gray"',
      description: "Anodized aluminum chassis color preset.",
    },
    {
      name: "showNotch",
      type: "boolean",
      default: "true",
      description: "Displays the centered top bezel camera notch.",
    },
    {
      name: "glare",
      type: "boolean",
      default: "true",
      description: "Adds a subtle laminated glass reflection across the screen.",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "Custom desktop UI rendered inside the laptop display.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional classes merged onto the outer mockup wrapper.",
    },
  ],
  usageCode: `import { LaptopMockupCard } from "@/components/ui/laptop-mockup-card";

export function DesktopShowcase() {
  return (
    <LaptopMockupCard variant="midnight">
      <div className="p-6 text-sm text-white">App preview content</div>
    </LaptopMockupCard>
  );
}`,
};
