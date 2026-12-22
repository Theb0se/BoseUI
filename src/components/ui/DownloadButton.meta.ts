import type { PulseComponentMeta } from "../../types/component";

export const DownloadButtonMeta: PulseComponentMeta = {
  title: "Download Button",
  description: "Download button that fills left-to-right with a tabular percentage track, then transitions to a checkmark and Saved label.",
  tagline: "Download button with built-in progress fill and completion state.",
  category: "Buttons",
  badges: ["New", "Buttons", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["download button react", "progress download button", "animated button tailwind"],
  features: ["GPU-friendly scaleX progress fill.", "Tabular percentage readout and automatic reset."],
  accessibility: ["Uses aria-live polite announcements and disabled state while downloading."],
  props: [
    { name: "label", type: "string", default: '"Download"', description: "Idle button label." },
    { name: "savedLabel", type: "string", default: '"Saved"', description: "Completion label." },
    { name: "durationMs", type: "number", default: "1600", description: "Simulated progress duration in ms." },
    { name: "onComplete", type: "() => void", default: "undefined", description: "Called when progress hits 100%." },
  ],
  usageCode: `import { DownloadButton } from "@/components/ui/download-button";\n\nexport function DownloadDemo() {\n  return <DownloadButton label="Download PDF" />;\n}`,
};

export default DownloadButtonMeta;
