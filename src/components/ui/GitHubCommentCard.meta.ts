import type { PulseComponentMeta } from "../../types/component";

export const GitHubCommentCardMeta: PulseComponentMeta = {
  title: "GitHub Comment Card",
  description: "GitHub issue or pull-request comment card with author header bar, role badge, code block, and interactive emoji reaction pills.",
  tagline: "GitHub PR/issue comment card with code block and reactions.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: false,
  keywords: ["github comment card react", "issue comment tailwind", "pr comment component"],
  features: ["Matches GitHub light and dark comment chrome.", "Interactive emoji reaction pills with tabular counts."],
  accessibility: ["Each reaction button exposes aria-pressed and a readable label."],
  props: [
    { name: "author", type: "string", default: '"theb0se"', description: "Comment author username." },
    { name: "badge", type: "string", default: '"Owner"', description: "Role badge text." },
    { name: "body", type: "string", default: "...", description: "Comment text." },
    { name: "codeBlock", type: "string", default: "...", description: "Optional code snippet." },
  ],
  usageCode: `import { GitHubCommentCard } from "@/components/ui/git-hub-comment-card";\n\nexport function GitHubCommentDemo() {\n  return <GitHubCommentCard author="theb0se" badge="Owner" />;\n}`,
};

export default GitHubCommentCardMeta;
