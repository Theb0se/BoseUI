import type { PulseComponentMeta } from "../../types/component";

export const DeleteWithUndoRowMeta: PulseComponentMeta = {
  title: "Delete With Undo Row",
  description:
    "List item row that folds away into an undo banner with a draining linear countdown bar before finalizing deletion.",
  tagline: "Row that folds away while an undo countdown bar drains.",
  category: "Overlays",
  badges: ["New", "Destructive UX", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "delete with undo react",
    "undo delete row",
    "framer motion undo timer",
    "tailwind list delete",
  ],
  features: [
    "Folds row smoothly into a high-contrast undo banner with a linear draining timer.",
    "Cancels the deletion timeout and restores the row cleanly when Undo is clicked.",
    "Fires onCommitDelete only after the undo window expires.",
  ],
  accessibility: [
    "Announces removal via role='status' and aria-live='polite'.",
    "Supports keyboard activation and respects prefers-reduced-motion.",
  ],
  props: [
    { name: "title", type: "string", default: '"design-tokens-v2.json"', description: "Primary row title." },
    { name: "meta", type: "string", description: "Secondary metadata text." },
    { name: "undoDurationMs", type: "number", default: "5000", description: "Undo timer duration in milliseconds." },
    { name: "onCommitDelete", type: "() => void", description: "Called after the timer expires." },
    { name: "onUndo", type: "() => void", description: "Called when the user restores the row." },
  ],
  usageCode: `import { DeleteWithUndoRow } from "@/components/ui/delete-with-undo-row";

export function FileItem() {
  return <DeleteWithUndoRow title="design-tokens-v2.json" undoDurationMs={5000} />;
}`,
};

export default DeleteWithUndoRowMeta;
