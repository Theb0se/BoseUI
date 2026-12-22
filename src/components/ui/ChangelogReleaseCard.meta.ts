import type { PulseComponentMeta } from "../../types/component";

export const ChangelogReleaseCardMeta: PulseComponentMeta = {
  title: "Changelog Release Card",
  description: "Expandable release note card with version badge, summary, and color-coded Added/Fixed/Removed entries.",
  tagline: "Expandable changelog card with tagged release entries.",
  category: "Cards",
  badges: ["New", "Docs UI", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["changelog card react", "release notes card tailwind"],
  features: ["Smooth height collapse via AnimatePresence.", "Color-coded Added, Fixed, and Removed badges."],
  accessibility: ["Uses aria-expanded on the disclosure toggle button."],
  props: [
    { name: "version", type: "string", default: '"v2.4.0"', description: "Release version label." },
    { name: "date", type: "string", default: '"Dec 22, 2026"', description: "Publish date." },
    { name: "defaultOpen", type: "boolean", default: "true", description: "Starts expanded." },
  ],
  usageCode: `import { ChangelogReleaseCard } from "@/components/ui/changelog-release-card";\n\nexport function Release() {\n  return <ChangelogReleaseCard version="v2.4.0" />;\n}`,
};

export default ChangelogReleaseCardMeta;
