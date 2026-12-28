import type { PulseComponentMeta } from "../../types/component";

export const StatsCardMeta: PulseComponentMeta = {
  title: "Stats Card",
  description:
    "Clean KPI statistics card featuring tabular numerals, trend delta indicator, comparison window label, and a self-drawing SVG sparkline.",
  tagline: "KPI statistics card with delta indicator and animated SVG sparkline.",
  category: "Cards",
  badges: ["New", "Dashboard", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "stats card react",
    "kpi card tailwind",
    "dashboard metric card",
    "animated sparkline card",
  ],
  features: [
    "Self-drawing SVG sparkline computed dynamically from any numeric series.",
    "Tabular numerals prevent width jitter when KPI values update live.",
    "Supports up, down, and neutral trend states with calibrated light/dark colors.",
  ],
  accessibility: [
    "Semantic article wrapper with decorative sparkline marked aria-hidden='true'.",
    "Disables entrance and pathLength animation when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "label", type: "string", default: '"Response time"', description: "Metric title." },
    { name: "value", type: "string | number", default: '"142 ms"', description: "Formatted KPI value." },
    { name: "delta", type: "string", default: '"+12.4%"', description: "Percent or absolute change string." },
    { name: "trend", type: '"up" | "down" | "neutral"', default: '"up"', description: "Trend icon and tint direction." },
    { name: "comparison", type: "string", default: '"vs last 30 days"', description: "Short comparison window label." },
    { name: "series", type: "number[]", description: "Numeric series plotted as the sparkline." },
  ],
  usageCode: `import { StatsCard } from "@/components/ui/stats-card";

export function MetricsRow() {
  return (
    <StatsCard
      label="Response time"
      value="142 ms"
      delta="+12.4%"
      trend="up"
      comparison="vs last 30 days"
    />
  );
}`,
};

export default StatsCardMeta;
