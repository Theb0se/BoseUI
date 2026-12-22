import type { PulseComponentMeta } from "../../types/component";

export const ContextChartCardMeta: PulseComponentMeta = {
  title: "Context Chart Card",
  description:
    "AI context-window usage chart card with a segmented stacked bar, interactive hover/focus highlighting, remaining capacity readout, and tabular breakdown legend.",
  tagline: "Segmented context-window usage chart with interactive breakdown legend.",
  category: "Cards",
  badges: ["New", "AI UI", "Dashboard", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "context window chart",
    "token usage card react",
    "ai usage breakdown",
    "segmented bar chart tailwind",
  ],
  features: [
    "Zero-dependency segmented stacked bar with staggered scaleX entrance.",
    "Hovering or focusing any bar segment or legend row highlights that exact share.",
    "Color-shifts the headline percentage at 80% (amber) and 95% (rose).",
    "Tabular numerals across percentage, used/total ratio, and category legend.",
  ],
  accessibility: [
    "Interactive segment and legend buttons expose clear labels and focus rings.",
    "Respects prefers-reduced-motion on entrance and opacity transitions.",
  ],
  props: [
    { name: "title", type: "string", default: '"Context window"', description: "Card heading." },
    { name: "subtitle", type: "string", default: '"200k token limit"', description: "Subtitle line." },
    { name: "totalTokens", type: "number", default: "200000", description: "Maximum token capacity." },
    { name: "segments", type: "ContextSegment[]", description: "Breakdown entries ({ id, label, tokens, color })." },
  ],
  usageCode: `import { ContextChartCard } from "@/components/ui/context-chart-card";

export function TokenUsagePanel() {
  return <ContextChartCard totalTokens={200000} />;
}`,
};

export default ContextChartCardMeta;
