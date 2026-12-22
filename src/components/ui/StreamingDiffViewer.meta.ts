import type { PulseComponentMeta } from "../../types/component";

export const StreamingDiffViewerMeta: PulseComponentMeta = {
  title: "Streaming Diff Viewer",
  description:
    "Unified code diff viewer with staggered line reveal, added/removed counters, and inline Accept/Reject controls for AI code review flows.",
  tagline: "Unified code diff with staggered line reveal and accept/reject controls.",
  category: "Motion",
  badges: ["New", "AI UI", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "diff viewer react",
    "ai code diff ui",
    "streaming diff framer motion",
    "tailwind code diff",
  ],
  features: [
    "Staggered per-line entrance with accurate old/new line numbers and +/- counts.",
    "Inline Accept/Reject hunk actions with replay button to reset state.",
    "Respects prefers-reduced-motion by rendering all lines immediately.",
  ],
  accessibility: [
    "Visible focus rings on Accept, Reject, and Replay controls.",
    "Maintains readable contrast in both light and dark themes.",
  ],
  props: [
    { name: "filename", type: "string", default: '"src/components/SpringButton.tsx"', description: "File path shown in the header." },
    { name: "lines", type: "DiffLine[]", description: "Unified diff entries ({ type, oldLine, newLine, code })." },
    { name: "onAccept", type: "() => void", description: "Called when Accept is clicked." },
    { name: "onReject", type: "() => void", description: "Called when Reject is clicked." },
  ],
  usageCode: `import { StreamingDiffViewer } from "@/components/ui/streaming-diff-viewer";

export function PatchReview() {
  return <StreamingDiffViewer onAccept={() => console.log("accepted")} />;
}`,
};

export default StreamingDiffViewerMeta;
