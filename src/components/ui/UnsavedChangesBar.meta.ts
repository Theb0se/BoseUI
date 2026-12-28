import type { PulseComponentMeta } from "../../types/component";

export const UnsavedChangesBarMeta: PulseComponentMeta = {
  title: "Unsaved Changes Bar",
  description:
    "Settings save bar that springs into view when a form is dirty, featuring Discard, Save loading morph, and saved confirmation.",
  tagline: "Dirty-form save bar with spring entrance and loading/saved morph.",
  category: "Overlays",
  badges: ["New", "SaaS UI", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["unsaved changes bar", "sticky save bar react", "settings save toast"],
  features: [
    "Appears smoothly only when dirty is true.",
    "Save button transitions from idle → spinner → check before dismissing.",
    "Includes Discard action and demo simulation toggle when uncontrolled.",
  ],
  accessibility: [
    "Announces dirty/saved status via role='status' and aria-live='polite'.",
    "Respects prefers-reduced-motion.",
  ],
  props: [
    { name: "dirty", type: "boolean", description: "Controlled dirty state." },
    { name: "message", type: "string", default: '"You have unsaved changes"', description: "Status label." },
    { name: "onSave", type: "() => void | Promise<void>", description: "Async save callback." },
    { name: "onDiscard", type: "() => void", description: "Discard callback." },
  ],
  usageCode: `import { UnsavedChangesBar } from "@/components/ui/unsaved-changes-bar";

export function SettingsFooter({ dirty }: { dirty: boolean }) {
  return <UnsavedChangesBar dirty={dirty} onSave={async () => {}} onDiscard={() => {}} />;
}`,
};

export default UnsavedChangesBarMeta;
