import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "CRT Monitor Frame",
  description:
    "Retro CRT monitor bezel with scanline overlay, curved glass vignette, channel switching with static burst, and horizontal-line power collapse animation.",
  tagline: "Retro CRT display frame with scanlines, channel switching, and power collapse.",
  category: "Mockups",
  badges: ["Framer Motion", "Tailwind CSS", "Retro", "Reduced Motion"],
  createdAt: "2026-12-10",
  keywords: [
    "react crt monitor frame",
    "retro tv frame react",
    "scanline screen mockup",
    "crt power off animation",
    "framer motion monitor bezel",
  ],
  features: [
    "Authentic CRT horizontal-line power collapse and expand animation",
    "Optional horizontal scanline overlay and curved tube vignette",
    "Interactive channel switcher with brief static interference flash",
    "Supports custom children or built-in channel presets with prefers-reduced-motion",
  ],
  accessibility: [
    "Power button exposes aria-pressed state and descriptive aria-label",
    "Decorative scanlines, vignette, and static layers are marked aria-hidden",
  ],
  props: [
    {
      name: "channels",
      type: "CRTMonitorChannel[]",
      description: "Channel presets ({ id, label, title, subtitle, src }).",
    },
    {
      name: "scanlines",
      type: "boolean",
      default: "true",
      description: "Toggles the horizontal CRT scanline overlay.",
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: "Optional custom UI rendered inside the CRT viewport.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the monitor bezel.",
    },
  ],
  usageCode: `import { CRTMonitorFrame } from "@/components/ui/crt-monitor-frame";

export default function CRTMonitorFrameDemo() {
  return <CRTMonitorFrame scanlines />;
}
`,
};
