import type { PulseComponentMeta } from "../../types/component";

export const MorphingSelectMeta: PulseComponentMeta = {
  title: "Morphing Select",
  description:
    "Accessible dropdown select where the chosen option glides into the trigger using Framer Motion layoutId, with scroll containment and keyboard dismissal.",
  tagline: "Dropdown select where the selected option glides into the trigger.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "animated select react",
    "morphing select dropdown",
    "framer motion select",
    "tailwind listbox",
  ],
  features: [
    "Shared layoutId transition moves the chosen option smoothly into the trigger.",
    "Scroll-contained listbox menu with optional hint labels per option.",
    "Controlled and uncontrolled modes with Escape and outside-click dismissal.",
  ],
  accessibility: [
    "Implements aria-haspopup='listbox', role='listbox', and role='option' with aria-selected.",
    "Restores focus to the trigger button after selection or Escape.",
    "Respects prefers-reduced-motion.",
  ],
  props: [
    { name: "options", type: "SelectOption[]", description: "Selectable items ({ value, label, hint })." },
    { name: "value", type: "string", description: "Controlled active value." },
    { name: "defaultValue", type: "string", description: "Initial value when uncontrolled." },
    { name: "onValueChange", type: "(value: string) => void", description: "Called when an option is selected." },
    { name: "label", type: "string", default: '"Framework"', description: "Visible label." },
    { name: "placeholder", type: "string", default: '"Choose a framework"', description: "Empty state text." },
  ],
  usageCode: `import { useState } from "react";
import { MorphingSelect } from "@/components/ui/morphing-select";

export function FrameworkSelect() {
  const [framework, setFramework] = useState("nextjs");
  return <MorphingSelect value={framework} onValueChange={setFramework} />;
}`,
};

export default MorphingSelectMeta;
