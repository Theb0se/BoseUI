import type { PulseComponentMeta } from "../../types/component";

export const ElasticRadioGroupMeta: PulseComponentMeta = {
  title: "Elastic Radio Group",
  description:
    "Accessible radio group whose selected indicator dot travels between options via Framer Motion layoutId with a brief vertical stretch.",
  tagline: "Radio group with a traveling dot that stretches between options.",
  category: "Inputs",
  badges: ["New", "Inputs", "Spring Physics", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "elastic radio group",
    "animated radio buttons react",
    "framer motion radio",
    "tailwind radio group",
  ],
  features: [
    "Selected dot travels smoothly between options using shared layoutId springs.",
    "Brief vertical squash-and-stretch impulse emphasizes travel direction.",
    "Controlled/uncontrolled state plus Arrow key navigation.",
  ],
  accessibility: [
    "Implements role='radiogroup' and role='radio' with aria-checked.",
    "Supports ArrowUp, ArrowDown, ArrowLeft, and ArrowRight cycling.",
    "Disables dot travel and stretch under prefers-reduced-motion.",
  ],
  props: [
    { name: "options", type: "RadioOption[]", description: "Selectable items ({ value, label, description })." },
    { name: "value", type: "string", description: "Controlled active value." },
    { name: "defaultValue", type: "string", description: "Initial value when uncontrolled." },
    { name: "onValueChange", type: "(value: string) => void", description: "Called when selection changes." },
    { name: "label", type: "string", default: '"Release channel"', description: "Accessible group label." },
  ],
  usageCode: `import { useState } from "react";
import { ElasticRadioGroup } from "@/components/ui/elastic-radio-group";

export function ChannelPicker() {
  const [channel, setChannel] = useState("stable");
  return <ElasticRadioGroup value={channel} onValueChange={setChannel} />;
}`,
};

export default ElasticRadioGroupMeta;
