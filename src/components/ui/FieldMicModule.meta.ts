import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Field Mic Module",
  description:
    "Compact field-recorder face widget featuring a glowing REC/MUTE capsule switch, dual stereo L/R VU level meters, and three preamp gain trim detents.",
  tagline: "Compact field-recorder module with stereo VU meters and gain trim.",
  category: "Widgets",
  badges: ["New", "Widgets", "Audio", "Hardware"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "field mic module",
    "recorder face widget",
    "stereo vu meter react",
    "microphone preamp ui",
  ],
  features: [
    "One-tap REC / MUTE capsule switch with tally indicator.",
    "Spring-animated stereo L/R level bars responding to preamp gain.",
    "Three calibrated preamp trim stops (-6 dB, 0 dB, +6 dB).",
  ],
  accessibility: [
    "Mute/Arm toggle and gain trim buttons expose aria-pressed states.",
    "Honors prefers-reduced-motion.",
  ],
  props: [
    { name: "defaultArmed", type: "boolean", default: "true", description: "Initial armed/recording state." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { FieldMicModule } from "@/components/ui/field-mic-module";

export function Example() {
  return <FieldMicModule defaultArmed />;
}`,
};

export default meta;
