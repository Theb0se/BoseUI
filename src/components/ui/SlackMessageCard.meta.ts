import type { PulseComponentMeta } from "../../types/component";

export const SlackMessageCardMeta: PulseComponentMeta = {
  title: "Slack Message Card",
  description: "Workspace chat message card with channel header, inline command block, thread reply count, and clickable emoji reaction pills.",
  tagline: "Slack message card with interactive emoji reactions.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["slack message card react", "slack chat ui tailwind", "reaction pills component"],
  features: ["Interactive emoji reaction chips with live count toggle.", "Includes channel bar, code snippet block, and thread summary."],
  accessibility: ["Each reaction chip exposes aria-pressed and accessible count label."],
  props: [
    { name: "channel", type: "string", default: '"design-eng"', description: "Channel name without #." },
    { name: "author", type: "string", default: '"Marcus Chen"', description: "Message author." },
    { name: "message", type: "string", default: "...", description: "Message body." },
    { name: "codeSnippet", type: "string", default: "...", description: "Optional monospace code line." },
    { name: "reactions", type: "SlackReaction[]", default: "DEFAULT_REACTIONS", description: "Emoji reactions list." },
  ],
  usageCode: `import { SlackMessageCard } from "@/components/ui/slack-message-card";\n\nexport function SlackDemo() {\n  return <SlackMessageCard channel="design-eng" author="Marcus Chen" />;\n}`,
};

export default SlackMessageCardMeta;
