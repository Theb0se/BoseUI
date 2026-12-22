import type { PulseComponentMeta } from "../../types/component";

export const FollowButtonMeta: PulseComponentMeta = {
  title: "Follow Button",
  description: "Width-morphing Follow toggle that transitions to Following and swaps to a subtle Unfollow state on hover.",
  tagline: "Morphing Follow / Following / Unfollow toggle button.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["follow button react", "following unfollow toggle", "animated button width"],
  features: ["Smooth spring width morph between states.", "Controlled and uncontrolled support with hover Unfollow preview."],
  accessibility: ["Toggle semantics with aria-pressed and high-contrast focus ring."],
  props: [
    { name: "following", type: "boolean", default: "undefined", description: "Controlled following state." },
    { name: "defaultFollowing", type: "boolean", default: "false", description: "Initial uncontrolled state." },
    { name: "onFollowingChange", type: "(following: boolean) => void", default: "undefined", description: "Change handler." },
  ],
  usageCode: `import { FollowButton } from "@/components/ui/follow-button";\n\nexport function FollowDemo() {\n  return <FollowButton />;\n}`,
};

export default FollowButtonMeta;
