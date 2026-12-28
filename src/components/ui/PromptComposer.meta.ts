import type { PulseComponentMeta } from "../../types/component";

export const PromptComposerMeta: PulseComponentMeta = {
  title: "Prompt Composer",
  description:
    "Auto-growing AI prompt input with spring-animated attachment chips, mode selector, Enter-to-send, and a send button that morphs into a stop control.",
  tagline: "Auto-growing prompt input with animated chips and send/stop morph.",
  category: "Motion",
  badges: ["New", "AI UI", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "prompt composer react",
    "ai chat input component",
    "framer motion chatbox",
    "tailwind prompt input",
  ],
  features: [
    "Auto-resizes cleanly up to a max height without scroll jitter.",
    "Removable attachment chips animate smoothly on enter and exit.",
    "Submit button morphs from ArrowUp to Stop square while generating.",
    "Supports Enter to submit and Shift+Enter for new lines.",
  ],
  accessibility: [
    "Properly labeled textarea, attachment remove buttons, and mode tablist.",
    "Respects prefers-reduced-motion across chip and icon transitions.",
  ],
  props: [
    { name: "models", type: "string[]", default: '["Fast", "Balanced", "Reasoning"]', description: "Selectable mode labels." },
    { name: "placeholder", type: "string", description: "Textarea placeholder copy." },
    { name: "onSubmit", type: "(payload) => void", description: "Called with prompt, model, and attachments on submit." },
  ],
  usageCode: `import { PromptComposer } from "@/components/ui/prompt-composer";

export function ChatInput() {
  return <PromptComposer onSubmit={(payload) => console.log(payload)} />;
}`,
};

export default PromptComposerMeta;
