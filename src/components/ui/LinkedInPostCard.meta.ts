import type { PulseComponentMeta } from "../../types/component";

export const LinkedInPostCardMeta: PulseComponentMeta = {
  title: "LinkedIn Post Card",
  description: "LinkedIn feed post card with author headline, connection badge, expandable see-more text, reaction summary, and interactive action bar.",
  tagline: "LinkedIn post card with expandable copy and live reactions.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["linkedin post card react", "linkedin embed tailwind", "social feed card component"],
  features: ["Smooth expandable see-more / show-less transition.", "Interactive Like, Repost, and Send feedback with tabular counts."],
  accessibility: ["Toggle controls use aria-pressed with high-contrast focus outlines."],
  props: [
    { name: "name", type: "string", default: '"Ananya Rao"', description: "Author full name." },
    { name: "headline", type: "string", default: "...", description: "Author role or tagline." },
    { name: "content", type: "string", default: "...", description: "Visible post preview text." },
    { name: "moreContent", type: "string", default: "...", description: "Optional expandable text." },
  ],
  usageCode: `import { LinkedInPostCard } from "@/components/ui/linked-in-post-card";\n\nexport function LinkedInDemo() {\n  return <LinkedInPostCard name="Ananya Rao" />;\n}`,
};

export default LinkedInPostCardMeta;
