import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Organic Presence Card",
  description:
    "Identity presence widget with a smoothly morphing organic avatar silhouette, live status indicator dot, and interactive Active / Focus / Away availability selector.",
  tagline: "Morphing organic avatar presence widget with availability status controls.",
  category: "Widgets",
  badges: ["New", "Widgets", "Identity", "Interactive"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "organic presence card",
    "blob profile widget",
    "avatar status card react",
    "presence widget ui",
  ],
  features: [
    "Continuously morphing organic avatar border-radius silhouette.",
    "Synchronized gradient palette and status LED across Active, Focus, and Away modes.",
    "Respects prefers-reduced-motion cleanly.",
  ],
  accessibility: [
    "Availability buttons expose aria-pressed and high-contrast focus rings.",
  ],
  props: [
    { name: "name", type: "string", default: '"Rishabh Bose"', description: "Profile display name." },
    { name: "role", type: "string", default: '"Design Engineer"', description: "Role or subtitle." },
    { name: "defaultStatus", type: '"Active" | "Focus" | "Away"', default: '"Active"', description: "Initial status." },
    { name: "className", type: "string", default: "undefined", description: "Additional outer classes." },
  ],
  usageCode: `import { OrganicPresenceCard } from "@/components/ui/organic-presence-card";

export function Example() {
  return <OrganicPresenceCard name="Alex Rivera" role="Staff Engineer" />;
}`,
};

export default meta;
