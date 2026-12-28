import type { PulseComponentMeta } from "../../types/component";

export const ConfirmDialogMeta: PulseComponentMeta = {
  title: "Confirm Dialog",
  description:
    "Accessible destructive confirmation alertdialog with spring entrance, Escape dismissal, and async loading button state.",
  tagline: "Destructive confirmation dialog with async loading state.",
  category: "Overlays",
  badges: ["New", "Destructive UX", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["confirm dialog react", "delete confirmation modal", "tailwind alertdialog"],
  features: [
    "Uses role='alertdialog' with aria-modal and Escape dismissal.",
    "Async onConfirm handler shows an inline spinner until completion.",
  ],
  accessibility: [
    "Locks dismissal while confirm action is loading.",
    "Respects prefers-reduced-motion.",
  ],
  props: [
    { name: "triggerLabel", type: "string", default: '"Delete project"', description: "Trigger button text." },
    { name: "title", type: "string", default: '"Delete project?"', description: "Dialog heading." },
    { name: "description", type: "string", description: "Warning explanation text." },
    { name: "confirmLabel", type: "string", default: '"Delete"', description: "Primary confirm button label." },
    { name: "onConfirm", type: "() => void | Promise<void>", description: "Async confirm handler." },
  ],
  usageCode: `import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function DangerZone() {
  return <ConfirmDialog onConfirm={async () => console.log("deleted")} />;
}`,
};

export default ConfirmDialogMeta;
