import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Split Chronograph",
  description:
    "High-precision millisecond stopwatch widget with recessed digital readout, Start/Stop/Lap/Reset transport buttons, and live split lap capture list.",
  tagline: "Millisecond split-lap chronograph widget with Start, Lap, and Reset controls.",
  category: "Widgets",
  badges: ["New", "Widgets", "Timing", "Interactive"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "split chronograph",
    "stopwatch widget react",
    "lap timer component",
    "millisecond timer ui",
  ],
  features: [
    "Tabular MM:SS.cc centisecond counter with zero layout jitter.",
    "Instant Lap split capture recording up to recent splits.",
    "Clean Start/Stop/Reset hardware transport deck.",
  ],
  accessibility: [
    "Start/Stop control exposes aria-pressed state.",
    "Reset button includes explicit aria-label.",
  ],
  props: [
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { SplitChronograph } from "@/components/ui/split-chronograph";

export function Example() {
  return <SplitChronograph />;
}`,
};

export default meta;
