import type { PulseComponentMeta } from "../../types/component";

export const CollapsibleAlertMeta: PulseComponentMeta = {
  title: "Collapsible Alert",
  description:
    "Info, success, warning, and error alert callout that collapses smoothly in height when dismissed.",
  tagline: "Dismissible alert callout with smooth height collapse.",
  category: "Overlays",
  badges: ["New", "Feedback", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["collapsible alert react", "dismissible callout tailwind", "animated banner"],
  features: [
    "Four semantic tones: info, success, warning, and error.",
    "Smooth height collapse on dismiss with restore button in demo mode.",
  ],
  accessibility: [
    "Uses role='alert' and accessible dismiss button label.",
    "Respects prefers-reduced-motion.",
  ],
  props: [
    { name: "tone", type: '"info" | "success" | "warning" | "error"', default: '"info"', description: "Visual status tone." },
    { name: "title", type: "string", default: '"Registry updated"', description: "Primary alert heading." },
    { name: "description", type: "string", description: "Optional supporting copy." },
    { name: "dismissible", type: "boolean", default: "true", description: "Shows dismiss button." },
    { name: "onDismiss", type: "() => void", description: "Called after dismissal." },
  ],
  usageCode: `import { CollapsibleAlert } from "@/components/ui/collapsible-alert";

export function Notice() {
  return <CollapsibleAlert tone="success" title="Saved" description="Your settings are live." />;
}`,
};

export default CollapsibleAlertMeta;
