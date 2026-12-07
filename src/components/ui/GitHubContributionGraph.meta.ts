import type { PulseComponentMeta } from "../../types/component";

export const GitHubContributionGraphMeta: PulseComponentMeta = {
  title: "GitHub Contribution Graph",
  description:
    "Kinetic 53-week GitHub contribution heatmap with column-wave entrance, spring-tracked tooltip, interactive intensity legend filtering, streak metrics, and arrow-key grid navigation.",
  tagline:
    "Interactive 53-week contribution heatmap with spring tooltips and streak stats.",
  category: "Cards",
  badges: ["Heatmap", "GitHub", "Tooltips", "Keyboard Nav"],
  createdAt: "2026-12-04",
  featured: true,
  keywords: [
    "github contribution graph",
    "contribution heatmap",
    "activity calendar react",
    "commit graph tailwind",
    "framer motion heatmap",
  ],
  features: [
    "Column-wave staggered entrance animation triggered on viewport entry.",
    "Spring-animated floating tooltip showing exact daily count and formatted UTC date.",
    "Interactive Less/More legend to highlight and filter cells by intensity level.",
    "Computes total contributions, current streak, longest streak, and active days.",
  ],
  accessibility: [
    "Uses role='grid', role='row', and role='gridcell' with descriptive aria-labels per day.",
    "Full ArrowLeft/ArrowRight/ArrowUp/ArrowDown keyboard navigation across weeks and days.",
    "Respects prefers-reduced-motion by disabling wave stagger and hover scale pops.",
  ],
  props: [
    {
      name: "data",
      type: "ContributionDay[]",
      required: true,
      description: "Array of daily entries containing ISO date (YYYY-MM-DD), count, and optional level (0–4).",
    },
    {
      name: "year",
      type: "number",
      description: "Optional year framing Jan 1 – Dec 31 when startDate/endDate are omitted.",
    },
    {
      name: "startDate",
      type: "string",
      description: "Optional explicit ISO start date (YYYY-MM-DD).",
    },
    {
      name: "endDate",
      type: "string",
      description: "Optional explicit ISO end date (YYYY-MM-DD).",
    },
    {
      name: "palette",
      type: '"emerald" | "amber" | "violet" | "monochrome"',
      default: '"emerald"',
      description: "Color scale used for the 5 contribution intensity levels.",
    },
    {
      name: "colors",
      type: "Record<0 | 1 | 2 | 3 | 4, string>",
      description: "Custom Tailwind class map overriding the palette per intensity level.",
    },
    {
      name: "cellSize",
      type: "number",
      default: "11",
      description: "Size of each day cell in pixels.",
    },
    {
      name: "cellGap",
      type: "number",
      default: "3",
      description: "Gap between day cells in pixels.",
    },
    {
      name: "cellRadius",
      type: "number",
      default: "9999",
      description: "Border radius of each day cell in pixels (defaults to circular cells).",
    },
    {
      name: "showMonthLabels",
      type: "boolean",
      default: "true",
      description: "Shows or hides month labels above the grid.",
    },
    {
      name: "showWeekdayLabels",
      type: "boolean",
      default: "true",
      description: "Shows or hides Mon/Wed/Fri labels to the left.",
    },
    {
      name: "showTooltip",
      type: "boolean",
      default: "true",
      description: "Shows or hides the floating spring tooltip.",
    },
    {
      name: "showStats",
      type: "boolean",
      default: "false",
      description: "Optional summary stats header (graph-only by default).",
    },
    {
      name: "showLegend",
      type: "boolean",
      default: "false",
      description: "Optional interactive Less–More intensity filter legend.",
    },
    {
      name: "formatTooltip",
      type: "(day: ContributionDay) => React.ReactNode",
      description: "Optional custom tooltip renderer.",
    },
    {
      name: "onSelectDay",
      type: "(day: ContributionDay) => void",
      description: "Callback fired when a day cell is clicked.",
    },
    {
      name: "className",
      type: "string",
      description: "Optional container class name.",
    },
  ],
  usageCode: `import { GitHubContributionGraph } from "@/components/ui/git-hub-contribution-graph";

export function Example() {
  return <GitHubContributionGraph data={data} year={2026} palette="emerald" />;
}`,
};

export default GitHubContributionGraphMeta;
