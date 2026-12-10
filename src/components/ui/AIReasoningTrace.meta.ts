import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "AI Reasoning Trace",
  description:
    "Collapsible AI thinking timeline with live step streaming, elapsed duration counter, smooth Framer Motion height projection, and replay control.",
  tagline: "Collapsible AI thinking timeline with streaming steps and elapsed timer.",
  category: "Motion",
  badges: ["AI UI", "Framer Motion", "Tailwind CSS", "Reduced Motion"],
  createdAt: "2026-12-10",
  keywords: [
    "react ai thinking component",
    "ai reasoning trace ui",
    "llm chain of thought ui",
    "streaming steps timeline react",
    "ai chat reasoning accordion",
  ],
  features: [
    "Streaming step-by-step reveal with elapsed duration timer and completion summary",
    "Smooth collapsible height projection powered by Framer Motion AnimatePresence",
    "Built-in replay button to re-trigger the reasoning sequence",
    "Respects prefers-reduced-motion by showing the full trace immediately without pings",
  ],
  accessibility: [
    "Toggle button exposes aria-expanded state and visible focus rings",
    "Uses semantic ordered list (<ol>) markup for sequential reasoning steps",
  ],
  props: [
    {
      name: "steps",
      type: "ReasoningStep[]",
      description: "Array of reasoning steps ({ id, label, detail }).",
    },
    {
      name: "stepIntervalMs",
      type: "number",
      default: "650",
      description: "Interval in milliseconds between simulated step reveals.",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "true",
      description: "Controls whether the trace accordion starts expanded.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the outer card.",
    },
  ],
  usageCode: `import { AIReasoningTrace } from "@/components/ui/ai-reasoning-trace";

export default function AIReasoningTraceDemo() {
  return <AIReasoningTrace stepIntervalMs={650} defaultOpen />;
}
`,
};
