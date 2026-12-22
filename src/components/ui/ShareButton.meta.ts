import type { PulseComponentMeta } from "../../types/component";

export const ShareButtonMeta: PulseComponentMeta = {
  title: "Share Button",
  description: "Share button that smoothly morphs into an inline row of quick actions for Copy link, X, and Email.",
  tagline: "Morphing share button with inline action tray.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["share button react", "inline share menu tailwind", "morphing share button"],
  features: ["Single pill container morphs smoothly between trigger and actions.", "Built-in copy feedback with automatic collapse."],
  accessibility: ["Grouped role with labeled controls and visible focus rings."],
  props: [
    { name: "url", type: "string", default: '"https://boseui.site"', description: "URL to share." },
    { name: "title", type: "string", default: '"BoseUI"', description: "Share text/subject." },
  ],
  usageCode: `import { ShareButton } from "@/components/ui/share-button";\n\nexport function ShareDemo() {\n  return <ShareButton url="https://boseui.site" title="BoseUI" />;\n}`,
};

export default ShareButtonMeta;
