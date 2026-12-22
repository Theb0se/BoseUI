import type { PulseComponentMeta } from "../../types/component";

export const CopyButtonMeta: PulseComponentMeta = {
  title: "Copy Button",
  description: "Standalone copy button where the copy icon morphs into a crisp checkmark with subtle confirmation tint.",
  tagline: "Compact copy button with animated check confirmation.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["copy button react", "animated clipboard button", "copy to clipboard tailwind"],
  features: ["Icon morph from copy to checkmark with spring feedback.", "Supports icon-only and labeled modes."],
  accessibility: ["Uses aria-live polite confirmation and descriptive aria-label."],
  props: [
    { name: "value", type: "string", default: '"npm install framer-motion"', description: "Text written to clipboard." },
    { name: "label", type: "string", default: '"Copy"', description: "Idle button label." },
    { name: "copiedLabel", type: "string", default: '"Copied"', description: "Label after copying." },
    { name: "iconOnly", type: "boolean", default: "false", description: "Renders a square icon button." },
  ],
  usageCode: `import { CopyButton } from "@/components/ui/copy-button";\n\nexport function CopyDemo() {\n  return <CopyButton value="npm i framer-motion" />;\n}`,
};

export default CopyButtonMeta;
