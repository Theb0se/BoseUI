import type { PulseComponentMeta } from "../../types/component";

export const AudioSnippetCardMeta: PulseComponentMeta = {
  title: "Audio Snippet Card",
  description: "Compact podcast or audio clip card with optically centered play/pause toggle and animated equalizer bars.",
  tagline: "Compact audio clip card with animated equalizer bars.",
  category: "Cards",
  badges: ["New", "Media", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["audio card react", "podcast card tailwind", "equalizer animation"],
  features: ["Optically aligned Play triangle (+1px X nudge).", "GPU-composited scaleY equalizer bars."],
  accessibility: ["Clear Play/Pause aria-label and reduced-motion static bars."],
  props: [
    { name: "title", type: "string", description: "Track or episode title." },
    { name: "subtitle", type: "string", description: "Short description." },
    { name: "duration", type: "string", default: '"04:12"', description: "Formatted duration." },
  ],
  usageCode: `import { AudioSnippetCard } from "@/components/ui/audio-snippet-card";\n\nexport function Clip() {\n  return <AudioSnippetCard />;\n}`,
};

export default AudioSnippetCardMeta;
