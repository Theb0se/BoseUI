import type { PulseComponentMeta } from "../../types/component";

export const BlogArticleCardMeta: PulseComponentMeta = {
  title: "Blog Article Card",
  description: "Editorial article card with category metadata, bookmark toggle morph, animated underline title, and reading time.",
  tagline: "Editorial article card with bookmark toggle and reading time.",
  category: "Cards",
  badges: ["New", "Editorial", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["blog card react", "article card tailwind", "bookmark card"],
  features: ["Outline-to-fill bookmark state toggle.", "Subtle spring hover lift."],
  accessibility: ["Uses aria-pressed on bookmark toggle."],
  props: [
    { name: "title", type: "string", description: "Article headline." },
    { name: "excerpt", type: "string", description: "Short summary." },
    { name: "readTime", type: "string", default: '"5 min read"', description: "Reading duration." },
  ],
  usageCode: `import { BlogArticleCard } from "@/components/ui/blog-article-card";\n\nexport function PostCard() {\n  return <BlogArticleCard />;\n}`,
};

export default BlogArticleCardMeta;
