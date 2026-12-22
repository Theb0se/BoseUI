import type { PulseComponentMeta } from "../../types/component";

export const SyncStatusPillMeta: PulseComponentMeta = {
  title: "Sync Status Pill",
  description:
    "Compact header/editor status chip that morphs smoothly in width between Saved, Saving, and Offline states.",
  tagline: "Width-morphing status chip for Saved, Saving, and Offline states.",
  category: "Motion",
  badges: ["New", "Status", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["sync status pill react", "save indicator framer motion", "editor status badge"],
  features: [
    "Morphs width fluidly with Framer Motion layout springs as labels change.",
    "Click to cycle states in uncontrolled demo mode.",
  ],
  accessibility: ["Uses role='status' and aria-live='polite' for live updates."],
  props: [
    { name: "status", type: '"saved" | "saving" | "offline"', description: "Controlled status." },
    { name: "interactive", type: "boolean", default: "true", description: "Allows cycling on click when uncontrolled." },
  ],
  usageCode: `import { SyncStatusPill } from "@/components/ui/sync-status-pill";

export function HeaderStatus() {
  return <SyncStatusPill status="saved" />;
}`,
};

export default SyncStatusPillMeta;
