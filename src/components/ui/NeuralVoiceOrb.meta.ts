import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Neural Voice Orb",
  description:
    "Interactive AI voice assistant widget featuring a luminous chromatic orb, pulsing concentric containment ring, and Standby / Listening / Thinking / Speaking state controls.",
  tagline: "Chromatic voice assistant orb widget with interactive state transitions.",
  category: "Widgets",
  badges: ["New", "Widgets", "AI Voice", "Interactive"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "neural voice orb",
    "voice assistant widget",
    "ai orb react",
    "listening state ui",
  ],
  features: [
    "Color-coded chromatic orb across Standby, Listening, Thinking, and Speaking modes.",
    "Clickable central orb and segmented tab selector with spring pill transition.",
    "Reduced-motion safe fallback disabling infinite pulse loops.",
  ],
  accessibility: [
    "Orb button announces current state and cycling action.",
    "State selector uses role='tablist' and role='tab' with aria-selected.",
  ],
  props: [
    {
      name: "defaultState",
      type: '"Standby" | "Listening" | "Thinking" | "Speaking"',
      default: '"Listening"',
      description: "Initial assistant activity state.",
    },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { NeuralVoiceOrb } from "@/components/ui/neural-voice-orb";

export function Example() {
  return <NeuralVoiceOrb defaultState="Thinking" />;
}`,
};

export default meta;
