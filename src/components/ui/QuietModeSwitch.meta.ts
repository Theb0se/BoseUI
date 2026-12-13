import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Quiet Mode Switch",
  description:
    "Hardware isolation switch widget for Do-Not-Disturb states with a spring-tilted crescent glyph, status LED, and timed silence window presets.",
  tagline: "Tactile Do-Not-Disturb isolation switch with timed silence presets.",
  category: "Widgets",
  badges: ["New", "Widgets", "Focus", "Hardware"],
  createdAt: "2026-12-13",
  featured: false,
  keywords: [
    "quiet mode switch",
    "dnd widget react",
    "do not disturb toggle",
    "focus switch ui",
  ],
  features: [
    "Spring-tilting moon/bell emblem with violet LED telemetry indicator.",
    "Quick duration preset chips (1h, 2h, Until 08:00) that arm quiet mode in one click.",
    "Accessible switch semantics and reduced-motion compliance.",
  ],
  accessibility: [
    "Primary toggle exposes role='switch' and aria-checked.",
    "Duration preset buttons expose aria-pressed.",
  ],
  props: [
    {
      name: "defaultActive",
      type: "boolean",
      default: "true",
      description: "Initial active state of Quiet Mode.",
    },
    {
      name: "className",
      type: "string",
      default: "undefined",
      description: "Additional Tailwind CSS classes merged onto the outer bezel.",
    },
  ],
  usageCode: `import { QuietModeSwitch } from "@/components/ui/quiet-mode-switch";

export function Example() {
  return <QuietModeSwitch defaultActive />;
}`,
};

export default meta;
