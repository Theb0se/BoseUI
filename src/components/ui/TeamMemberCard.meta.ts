import type { PulseComponentMeta } from "../../types/component";

export const TeamMemberCardMeta: PulseComponentMeta = {
  title: "Team Member Card",
  description:
    "Clean team directory profile card with avatar fallback, live availability status dot, role and department metadata, skill tags, and quick contact links.",
  tagline: "Team member card with availability indicator, focus tags, and contact links.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "team member card react",
    "team directory card tailwind",
    "staff profile card",
    "framer motion team card",
  ],
  features: [
    "Supports avatar image with 1px inset outline or monospace initials fallback.",
    "Four presence status states: online, away, busy, and offline.",
    "Optional department tag, location/timezone, bio, skill tags, and Email/GitHub/LinkedIn links.",
    "Subtle spring entrance and hover lift honoring prefers-reduced-motion.",
  ],
  accessibility: [
    "Semantic article wrapper with descriptive aria-labels on status and contact links.",
    "Visible focus rings on every interactive action.",
  ],
  props: [
    { name: "name", type: "string", default: '"Ananya Verma"', description: "Full name." },
    { name: "role", type: "string", default: '"Staff Design Engineer"', description: "Job title." },
    { name: "department", type: "string", default: '"Design Systems"', description: "Team or department badge." },
    { name: "location", type: "string", default: '"Bengaluru · IST"', description: "City or timezone line." },
    { name: "bio", type: "string", description: "Short biography." },
    { name: "avatarUrl", type: "string", description: "Optional portrait image URL." },
    { name: "initials", type: "string", default: '"AV"', description: "Fallback initials." },
    { name: "status", type: '"online" | "away" | "busy" | "offline"', default: '"online"', description: "Presence dot state." },
    { name: "skills", type: "string[]", description: "Optional focus or skill tags." },
    { name: "email", type: "string", description: "Contact email address." },
    { name: "githubUrl", type: "string", description: "GitHub profile URL." },
    { name: "linkedinUrl", type: "string", description: "LinkedIn profile URL." },
  ],
  usageCode: `import { TeamMemberCard } from "@/components/ui/team-member-card";

export function TeamGrid() {
  return (
    <TeamMemberCard
      name="Ananya Verma"
      role="Staff Design Engineer"
      department="Design Systems"
      status="online"
    />
  );
}`,
};

export default TeamMemberCardMeta;
