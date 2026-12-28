import type { PulseComponentMeta } from "../../types/component";

export const TweetCardMeta: PulseComponentMeta = {
  title: "Tweet Card",
  description: "Lightweight X / Twitter post embed card with verified badge, optional quote block, and interactive like, repost, bookmark, and copy-link actions.",
  tagline: "X / Twitter post card with interactive like, repost, and bookmark.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["tweet card react", "x post embed tailwind", "social media card component"],
  features: ["Zero-iframe X post card with dark mode support.", "Rolling tabular like and repost counters with spring heart pop."],
  accessibility: ["Toggle buttons expose aria-pressed and descriptive labels with visible focus rings."],
  props: [
    { name: "name", type: "string", default: '"Rishabh Bose"', description: "Display name." },
    { name: "handle", type: "string", default: '"RishabhBose31"', description: "Username without @." },
    { name: "content", type: "string", default: "...", description: "Post text body." },
    { name: "verified", type: "boolean", default: "true", description: "Shows verified check icon." },
    { name: "quotedTweet", type: "object", default: "undefined", description: "Optional nested quoted post." },
  ],
  usageCode: `import { TweetCard } from "@/components/ui/tweet-card";\n\nexport function TweetDemo() {\n  return <TweetCard name="Rishabh Bose" handle="RishabhBose31" />;\n}`,
};

export default TweetCardMeta;
