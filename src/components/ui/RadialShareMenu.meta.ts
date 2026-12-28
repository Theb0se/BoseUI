import type { PulseComponentMeta } from "../../types/component";

export const RadialShareMenuMeta: PulseComponentMeta = {
  title: "Radial Share Menu",
  description: "Circular send/share button that expands into an animated radial ring of sharing options: WhatsApp, X, LinkedIn, SMS, Email, Bluetooth/Native Share, and Copy Link.",
  tagline: "Animated circular share ring with WhatsApp, X, LinkedIn, SMS, Email & Bluetooth.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["radial share menu react", "circular share button tailwind", "animated share ring framer motion"],
  features: ["Staggered spring radial expansion with dashed orbit ring.", "Includes WhatsApp, X, LinkedIn, SMS, Email, Web Share / Bluetooth, and Copy Link.", "Closes cleanly on Escape or outside click with live copy confirmation toast."],
  accessibility: ["Exposes aria-expanded, labeled action links/buttons, Escape dismissal, and reduced-motion fallback."],
  props: [
    { name: "url", type: "string", default: '"https://boseui.site"', description: "Destination URL to share." },
    { name: "title", type: "string", default: '"Check out BoseUI — animated React components"', description: "Share message text." },
    { name: "radius", type: "number", default: "88", description: "Orbit radius in pixels." },
    { name: "onShare", type: "(channel: string) => void", default: "undefined", description: "Called when a share channel is clicked." },
  ],
  usageCode: `import { RadialShareMenu } from "@/components/ui/radial-share-menu";\n\nexport function RadialShareDemo() {\n  return <RadialShareMenu url="https://boseui.site" title="Check out BoseUI" />;\n}`,
};

export default RadialShareMenuMeta;
