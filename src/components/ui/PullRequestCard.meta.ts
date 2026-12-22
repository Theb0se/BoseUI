import type { PulseComponentMeta } from "../../types/component";

export const PullRequestCardMeta: PulseComponentMeta = {
  title: "Pull Request Card",
  description: "Compact PR card with status pill (Open, Merged, Draft), additions/deletions mini diff bar, and reviewer avatars that fan gently on hover.",
  tagline: "Pull request card with diff bar and fanning reviewer stack.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["pull request card react", "pr diff bar tailwind", "avatar fan hover"],
  features: ["Proportional +add / −del mini diff bar.", "Reviewer avatars fan apart smoothly on hover with reduced-motion fallback."],
  accessibility: ["Semantic article with descriptive labels and high-contrast status pills."],
  props: [
    { name: "number", type: "number", default: "184", description: "Pull request number." },
    { name: "title", type: "string", default: "...", description: "PR title." },
    { name: "status", type: '"open" | "merged" | "draft"', default: '"open"', description: "Current PR state." },
    { name: "additions", type: "number", default: "142", description: "Lines added." },
    { name: "deletions", type: "number", default: "38", description: "Lines deleted." },
  ],
  usageCode: `import { PullRequestCard } from "@/components/ui/pull-request-card";\n\nexport function PRDemo() {\n  return <PullRequestCard number={184} status="open" additions={142} deletions={38} />;\n}`,
};

export default PullRequestCardMeta;
