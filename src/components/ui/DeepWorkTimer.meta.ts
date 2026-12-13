import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Deep Work Timer",
  description:
    "Precision focus-interval countdown widget featuring an animated SVG progress ring, Focus/Short/Long spring tabs, cycle indicator LEDs, and Start/Pause/Reset/Skip controls.",
  tagline: "Precision focus interval timer with rotary ring and session cycle LEDs.",
  category: "Widgets",
  badges: ["New", "Widgets", "Productivity", "Interactive"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "deep work timer",
    "pomodoro widget react",
    "focus timer component",
    "countdown ring widget",
  ],
  features: [
    "Spring-animated SVG circular countdown ring across Focus (25m), Short (5m), and Long (15m) intervals.",
    "Sliding layoutId session mode tabs.",
    "4-cycle LED dot indicator and full Start/Pause/Reset/Skip controls.",
  ],
  accessibility: [
    "Mode tabs expose role='tablist', role='tab', and aria-selected.",
    "Transport controls expose aria-label and aria-pressed.",
  ],
  props: [
    { name: "defaultMode", type: '"focus" | "short" | "long"', default: '"focus"', description: "Initial interval mode." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { DeepWorkTimer } from "@/components/ui/deep-work-timer";

export function Example() {
  return <DeepWorkTimer defaultMode="focus" />;
}`,
};

export default meta;
