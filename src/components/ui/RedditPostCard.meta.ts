import type { PulseComponentMeta } from "../../types/component";

export const RedditPostCardMeta: PulseComponentMeta = {
  title: "Reddit Post Card",
  description: "Reddit-style thread card with subreddit header, flair pill, preview copy, and interactive upvote/downvote pill with rolling score.",
  tagline: "Reddit post card with upvote/downvote rolling counter.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: false,
  keywords: ["reddit post card react", "upvote downvote card tailwind", "forum card component"],
  features: ["Interactive upvote/downvote toggle with rolling score.", "Includes flair pill, comment counter, and copy-link share feedback."],
  accessibility: ["Upvote and downvote buttons expose aria-pressed and descriptive labels."],
  props: [
    { name: "subreddit", type: "string", default: '"reactjs"', description: "Subreddit name without r/." },
    { name: "title", type: "string", default: "...", description: "Post title." },
    { name: "score", type: "number", default: "418", description: "Initial vote score." },
    { name: "comments", type: "number", default: "63", description: "Comment count." },
  ],
  usageCode: `import { RedditPostCard } from "@/components/ui/reddit-post-card";\n\nexport function RedditDemo() {\n  return <RedditPostCard subreddit="reactjs" score={418} />;\n}`,
};

export default RedditPostCardMeta;
