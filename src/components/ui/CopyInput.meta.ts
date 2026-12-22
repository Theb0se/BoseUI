import type { PulseComponentMeta } from "../../types/component";

export const CopyInputMeta: PulseComponentMeta = {
  title: "Copy Input",
  description:
    "Read-only URL, invite link, or CLI command input with inline copy button that morphs from Copy to Check without shifting layout.",
  tagline: "Read-only input with zero-shift Copy-to-Check confirmation.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["copy input react", "clipboard input tailwind", "invite link input"],
  features: [
    "Auto-selects input value on focus for quick manual copy.",
    "Fixed-width Copy button morphs cleanly to Check with emerald confirmation border.",
    "Supports monospace or standard sans typography.",
  ],
  accessibility: [
    "Labeled readOnly input with dynamic aria-label on the copy button.",
    "Respects prefers-reduced-motion on icon swaps.",
  ],
  props: [
    { name: "value", type: "string", description: "Text value to display and copy." },
    { name: "label", type: "string", default: '"Install command"', description: "Label rendered above the input." },
    { name: "mono", type: "boolean", default: "true", description: "Uses monospace font for commands or URLs." },
    { name: "onCopy", type: "(value: string) => void", description: "Callback fired after copying." },
  ],
  usageCode: `import { CopyInput } from "@/components/ui/copy-input";

export function InviteField() {
  return <CopyInput label="Share link" value="https://boseui.site/components" mono={false} />;
}`,
};

export default CopyInputMeta;
