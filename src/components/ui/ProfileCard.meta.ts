import type { PulseComponentMeta } from "../../types/component";

export const ProfileCardMeta: PulseComponentMeta = {
  title: "Profile Card",
  description:
    "Clean user profile card with subtle dot-matrix cover band, avatar fallback, verified badge, metadata links, tabular stats, and an animated Follow toggle.",
  tagline: "User profile card with metadata, tabular stats, and Follow toggle.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "profile card react",
    "user profile card tailwind",
    "social profile card",
    "framer motion profile card",
  ],
  features: [
    "Supports avatar image with 1px inset outline or crisp monospace initials fallback.",
    "Stateful Follow / Following toggle button with AnimatePresence icon and label swap.",
    "Controlled (following + onFollowChange) or uncontrolled usage.",
    "Optional location, website link, join date, and tabular stats row.",
  ],
  accessibility: [
    "Semantic article element with description list (<dl>) for stats.",
    "Uses aria-pressed on the Follow toggle button with visible focus rings.",
    "Respects prefers-reduced-motion across entrance and button transitions.",
  ],
  props: [
    { name: "name", type: "string", default: '"Rishabh Bose"', description: "Display name." },
    { name: "handle", type: "string", default: '"@RishabhBose31"', description: "Username handle." },
    { name: "bio", type: "string", description: "Short biography paragraph." },
    { name: "avatarUrl", type: "string", description: "Optional avatar image URL." },
    { name: "initials", type: "string", default: '"RB"', description: "Fallback initials." },
    { name: "verified", type: "boolean", default: "true", description: "Shows verified check icon." },
    { name: "location", type: "string", default: '"India"', description: "Location metadata." },
    { name: "website", type: "string", default: '"boseui.site"', description: "Website label." },
    { name: "websiteUrl", type: "string", default: '"https://boseui.site"', description: "Website link destination." },
    { name: "joined", type: "string", default: '"Joined 2024"', description: "Join date label." },
    { name: "stats", type: "ProfileCardStat[]", description: "Array of { label, value } stats." },
    { name: "following", type: "boolean", description: "Controlled following state." },
    { name: "defaultFollowing", type: "boolean", default: "false", description: "Initial following state." },
    { name: "onFollowChange", type: "(following: boolean) => void", description: "Called when Follow toggles." },
    { name: "onMessage", type: "() => void", description: "Optional handler showing a Message button." },
  ],
  usageCode: `import { ProfileCard } from "@/components/ui/profile-card";

export function AuthorProfile() {
  return (
    <ProfileCard
      name="Rishabh Bose"
      handle="@RishabhBose31"
      onMessage={() => console.log("message")}
    />
  );
}`,
};

export default ProfileCardMeta;
