import type { PulseComponentMeta } from "../../types/component";

export const AsyncSubmitButtonMeta: PulseComponentMeta = {
  title: "Async Submit Button",
  description: "Single pill button handling idle, loading, success, and error states with smooth width morphing and a subtle shake on failure.",
  tagline: "Async submit pill with loading, success, and error shake states.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["async submit button react", "loading button animation", "error shake button"],
  features: ["Auto-sizing layout width across state changes.", "Subtle horizontal shake feedback on error with reduced-motion fallback."],
  accessibility: ["Uses aria-live polite state announcements and disabled loading state."],
  props: [
    { name: "label", type: "string", default: '"Save changes"', description: "Idle label." },
    { name: "loadingLabel", type: "string", default: '"Saving…"', description: "Pending label." },
    { name: "successLabel", type: "string", default: '"Saved"', description: "Success label." },
    { name: "errorLabel", type: "string", default: '"Try again"', description: "Error label." },
    { name: "simulateOutcome", type: '"success" | "error"', default: '"success"', description: "Demo outcome when no onSubmit handler is passed." },
  ],
  usageCode: `import { AsyncSubmitButton } from "@/components/ui/async-submit-button";\n\nexport function SubmitDemo() {\n  return <AsyncSubmitButton label="Save changes" />;\n}`,
};

export default AsyncSubmitButtonMeta;
