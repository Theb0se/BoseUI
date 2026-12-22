import type { PulseComponentMeta } from "../../types/component";

export const UpvoteButtonMeta: PulseComponentMeta = {
  title: "Upvote Button",
  description: "Upvote button where the arrow nudges up with a spring tick while the tabular count rolls vertically.",
  tagline: "Upvote button with spring arrow and rolling counter.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["upvote button react", "vote counter animation", "rolling number button"],
  features: ["Directional rolling counter via AnimatePresence popLayout.", "Controlled and uncontrolled vote state."],
  accessibility: ["Uses aria-pressed and dynamic aria-label with vote count."],
  props: [
    { name: "voted", type: "boolean", default: "undefined", description: "Controlled voted state." },
    { name: "defaultVoted", type: "boolean", default: "false", description: "Initial uncontrolled state." },
    { name: "count", type: "number", default: "128", description: "Base vote count." },
  ],
  usageCode: `import { UpvoteButton } from "@/components/ui/upvote-button";\n\nexport function UpvoteDemo() {\n  return <UpvoteButton count={128} />;\n}`,
};

export default UpvoteButtonMeta;
