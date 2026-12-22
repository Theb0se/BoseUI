import type { PulseComponentMeta } from "../../types/component";

export const ReactionButtonMeta: PulseComponentMeta = {
  title: "Reaction Button",
  description: "Compact pill trigger showing a reaction count that springs open a floating tray of emoji reactions.",
  tagline: "Reaction pill with spring-open emoji tray.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["reaction button react", "emoji reaction tray", "animated reaction pill"],
  features: ["Floating spring tray with instant selection feedback.", "Live tabular total count updates on toggle."],
  accessibility: ["Uses aria-expanded, aria-haspopup, and menuitem labels."],
  props: [
    { name: "reactions", type: "ReactionOption[]", default: "DEFAULT_REACTIONS", description: "Emoji options with initial counts." },
  ],
  usageCode: `import { ReactionButton } from "@/components/ui/reaction-button";\n\nexport function ReactionDemo() {\n  return <ReactionButton />;\n}`,
};

export default ReactionButtonMeta;
