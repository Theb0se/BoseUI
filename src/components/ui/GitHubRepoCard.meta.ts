import type { PulseComponentMeta } from "../../types/component";

export const GitHubRepoCardMeta: PulseComponentMeta = {
  title: "GitHub Repo Card",
  description: "Repository card displaying owner/repo title, animated language breakdown bar, tabular star/fork counters, and spring star toggle.",
  tagline: "Repository card with language bar and spring star button.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["github repo card react", "repository card tailwind", "star button animation"],
  features: ["Animated multi-language proportion bar.", "Spring quick-star toggle with live tabular star count."],
  accessibility: ["Toggle button uses aria-pressed and clear visible focus ring."],
  props: [
    { name: "owner", type: "string", default: '"boseui"', description: "Repository owner or org." },
    { name: "name", type: "string", default: '"boseui"', description: "Repository name." },
    { name: "stars", type: "number", default: "1284", description: "Initial star count." },
    { name: "forks", type: "number", default: "94", description: "Fork count." },
  ],
  usageCode: `import { GitHubRepoCard } from "@/components/ui/github-repo-card";\n\nexport function RepoDemo() {\n  return <GitHubRepoCard owner="boseui" name="boseui" stars={1284} forks={94} />;\n}`,
};

export default GitHubRepoCardMeta;
