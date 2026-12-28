import type { PulseComponentMeta } from "../../types/component";

export const DiscordMessageCardMeta: PulseComponentMeta = {
  title: "Discord Message Card",
  description: "Discord-style message card with role color, App/Bot badge, accented embed block, and interactive emoji reactions.",
  tagline: "Discord message card with embed block and reaction toggles.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: false,
  keywords: ["discord message card react", "discord embed tailwind", "bot notification card"],
  features: ["Left-accented embed block matching Discord dark and light styling.", "Clickable reaction chips with live tabular counts."],
  accessibility: ["Reaction toggles expose aria-pressed and accessible count labels."],
  props: [
    { name: "author", type: "string", default: '"BoseUI Bot"', description: "Sender display name." },
    { name: "isBot", type: "boolean", default: "true", description: "Shows App badge." },
    { name: "embedTitle", type: "string", default: "...", description: "Optional embed heading." },
    { name: "embedDescription", type: "string", default: "...", description: "Optional embed body." },
  ],
  usageCode: `import { DiscordMessageCard } from "@/components/ui/discord-message-card";\n\nexport function DiscordDemo() {\n  return <DiscordMessageCard author="BoseUI Bot" />;\n}`,
};

export default DiscordMessageCardMeta;
