import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Pulse Telemetry Tile",
  description:
    "Cardiovascular ECG telemetry widget with animated SVG QRS waveform sweep, BPM readout synchronized to heart-rate cadence, and Rest / Cardio / Peak effort zone presets.",
  tagline: "ECG waveform monitor widget with live BPM cadence and effort zone presets.",
  category: "Widgets",
  badges: ["New", "Widgets", "Biometric", "SVG"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "pulse telemetry tile",
    "heart rate widget",
    "ecg waveform react",
    "bpm monitor ui",
  ],
  features: [
    "Animated SVG QRS pulse sweep whose cycle speed tracks active BPM.",
    "Tabular BPM readout paired with training zone range indicator.",
    "Three interactive intensity presets: Rest (64 BPM), Cardio (136 BPM), Peak (174 BPM).",
  ],
  accessibility: [
    "Zone buttons expose aria-pressed states and high-contrast focus rings.",
    "Honors prefers-reduced-motion with static ECG trace.",
  ],
  props: [
    {
      name: "defaultZone",
      type: '"Rest" | "Cardio" | "Peak"',
      default: '"Rest"',
      description: "Initial cardiovascular effort zone.",
    },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { PulseTelemetryTile } from "@/components/ui/pulse-telemetry-tile";

export function Example() {
  return <PulseTelemetryTile defaultZone="Cardio" />;
}`,
};

export default meta;
