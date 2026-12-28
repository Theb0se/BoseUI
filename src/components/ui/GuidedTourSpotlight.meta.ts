import type { PulseComponentMeta } from "../../types/component";

export const GuidedTourSpotlightMeta: PulseComponentMeta = {
  title: "Guided Tour Spotlight",
  description:
    "Interactive onboarding spotlight that glides a shared layoutId focus ring between targets with step controls and keyboard navigation.",
  tagline: "Onboarding spotlight with a gliding focus ring and keyboard step navigation.",
  category: "Overlays",
  badges: ["New", "Overlays", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "guided tour react",
    "onboarding spotlight framer motion",
    "product walkthrough component",
    "tailwind tour popover",
  ],
  features: [
    "Shared layoutId spotlight ring smoothly tracks each highlighted target without layout shift.",
    "Supports Next, Back, Skip, Replay, Arrow keys, and Escape.",
    "Respects prefers-reduced-motion across spotlight and step transitions.",
  ],
  accessibility: [
    "Includes descriptive Previous/Next controls and keyboard shortcuts.",
    "Announces step count clearly (e.g., 1 / 3) with tabular numerals.",
  ],
  props: [
    { name: "steps", type: "TourStep[]", description: "Array of { id, title, description } steps." },
    { name: "className", type: "string", description: "Additional Tailwind classes." },
  ],
  usageCode: `import { GuidedTourSpotlight } from "@/components/ui/guided-tour-spotlight";

export function OnboardingDemo() {
  return <GuidedTourSpotlight />;
}`,
};

export default GuidedTourSpotlightMeta;
