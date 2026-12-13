import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Studio Tape Deck",
  description:
    "Tactile studio audio recorder widget with a 22-bar live reactive level meter, REC tally LED, elapsed MM:SS.t counter, and Record/Pause/Stop/Reset transport controls.",
  tagline: "22-bar hardware audio recorder with transport controls and live level meter.",
  category: "Widgets",
  badges: ["New", "Widgets", "Audio", "Interactive"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "studio tape deck",
    "audio recorder widget",
    "waveform recorder react",
    "vu meter widget",
  ],
  features: [
    "22 spring-animated acoustic level bars with peak rose indicators.",
    "Live 100ms elapsed time readout in MM:SS.t tabular monospace.",
    "Tactile Record/Pause, Stop, and Reset transport buttons.",
  ],
  accessibility: [
    "All transport controls have descriptive aria-label attributes and focus rings.",
    "Honors prefers-reduced-motion by stabilizing level bar heights.",
  ],
  props: [
    { name: "trackLabel", type: "string", default: '"TAKE_04.WAV"', description: "Take filename shown in the header." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { StudioTapeDeck } from "@/components/ui/studio-tape-deck";

export function Example() {
  return <StudioTapeDeck trackLabel="VOCAL_MAIN.WAV" />;
}`,
};

export default meta;
