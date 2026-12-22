import type { PulseComponentMeta } from "../../types/component";

export const SendButtonMeta: PulseComponentMeta = {
  title: "Send Button",
  description: "Submit button where the paper plane icon tilts and flies out to the top-right on click before settling back cleanly.",
  tagline: "Send button with flying paper-plane animation.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["send button react", "paper plane animation", "submit button framer motion"],
  features: ["Paper plane launches cleanly toward the top-right.", "Morphs to checkmark Sent confirmation and resets automatically."],
  accessibility: ["Uses aria-live polite state updates and respects reduced motion."],
  props: [
    { name: "label", type: "string", default: '"Send message"', description: "Idle button label." },
    { name: "sentLabel", type: "string", default: '"Sent"', description: "Confirmation label." },
    { name: "onSend", type: "() => void", default: "undefined", description: "Triggered on click." },
  ],
  usageCode: `import { SendButton } from "@/components/ui/send-button";\n\nexport function SendDemo() {\n  return <SendButton label="Send message" />;\n}`,
};

export default SendButtonMeta;
