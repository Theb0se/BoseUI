import type { PulseComponentMeta } from "../../types/component";

export const NotificationDigestCardMeta: PulseComponentMeta = {
  title: "Notification Digest Card",
  description: "Grouped unread notifications card with mark-all-read stagger fade, per-row dismiss fold, and empty-state restore.",
  tagline: "Unread notifications card with stagger read and dismiss fold.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["notification card react", "unread digest tailwind", "dismiss notification animation"],
  features: ["Staggered mark-all-read fade transition.", "Smooth row collapse on dismiss with one-click restore."],
  accessibility: ["Clear dismiss button aria-labels and keyboard focus visibility."],
  props: [
    { name: "title", type: "string", default: '"Notifications"', description: "Card heading." },
    { name: "items", type: "DigestNotification[]", default: "DEFAULT_ITEMS", description: "Notification rows." },
  ],
  usageCode: `import { NotificationDigestCard } from "@/components/ui/notification-digest-card";\n\nexport function DigestDemo() {\n  return <NotificationDigestCard />;\n}`,
};

export default NotificationDigestCardMeta;
