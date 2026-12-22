import type { PulseComponentMeta } from "../../types/component";

export const ActivityFeedCardMeta: PulseComponentMeta = {
  title: "Activity Feed Card",
  description: "Chronological activity feed card where new events slide in from the top and smoothly displace older entries.",
  tagline: "Chronological feed card with spring event insertion.",
  category: "Cards",
  badges: ["New", "Dashboard", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["activity feed card react", "timeline card tailwind", "animated event log"],
  features: ["AnimatePresence layout shifts for incoming events.", "Built-in demo button to simulate live activity."],
  accessibility: ["Semantic list markup with crisp contrast and focus rings."],
  props: [{ name: "events", type: "ActivityEvent[]", description: "Initial event list." }],
  usageCode: `import { ActivityFeedCard } from "@/components/ui/activity-feed-card";\n\nexport function Feed() {\n  return <ActivityFeedCard />;\n}`,
};

export default ActivityFeedCardMeta;
