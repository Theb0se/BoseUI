import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Keycap Deck",
  description:
    "Sculpted mechanical keycap shortcut deck with vertical press travel, Framer Motion spring rebound, and live physical keyboard press detection.",
  tagline: "Tactile mechanical keycaps with spring travel and live keyboard sync.",
  category: "Buttons",
  badges: ["Framer Motion", "Tailwind CSS", "Keyboard", "Tactile"],
  createdAt: "2026-12-10",
  keywords: [
    "react mechanical keycap button",
    "keyboard shortcut badge react",
    "3d keycap animation framer motion",
    "interactive kbd component react",
    "tactile key button tailwind",
  ],
  features: [
    "Sculpted 3D keycap well with vertical press travel and spring rebound",
    "Listens to physical window keydown/keyup events to depress matching keys live",
    "Supports custom key clusters, widths (sm, md, lg), and tunable spring stiffness/damping",
    "Respects prefers-reduced-motion by snapping key states without spring travel",
  ],
  accessibility: [
    "Each keycap is a semantic button with aria-pressed state and visible focus ring",
    "Supports both pointer interaction and Space/Enter keyboard activation",
  ],
  props: [
    {
      name: "keys",
      type: "KeycapItem[]",
      description: "Array of keycaps ({ label, matchKey, size }).",
    },
    {
      name: "caption",
      type: "string",
      default: '"Press keys on your keyboard or click to test"',
      description: "Helper text displayed below the keycap row.",
    },
    {
      name: "stiffness",
      type: "number",
      default: "520",
      description: "Framer Motion spring stiffness for keycap rebound.",
    },
    {
      name: "damping",
      type: "number",
      default: "26",
      description: "Framer Motion spring damping for keycap rebound.",
    },
    {
      name: "onTrigger",
      type: "(key: KeycapItem) => void",
      description: "Callback fired when a keycap is pressed.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the deck container.",
    },
  ],
  usageCode: `import { KeycapDeck } from "@/components/ui/keycap-deck";

export default function KeycapDeckDemo() {
  return (
    <KeycapDeck
      keys={[
        { label: "⌘", matchKey: "Meta", size: "md" },
        { label: "K", matchKey: "k", size: "sm" },
        { label: "↵", matchKey: "Enter", size: "md" },
      ]}
    />
  );
}
`,
};
