import type { PulseComponentMeta } from "../../types/component";

export const SharedTooltipGroupMeta: PulseComponentMeta = {
  title: "Shared Tooltip Group",
  description:
    "Single shared tooltip bubble that morphs smoothly in position and width as pointer or keyboard focus moves between toolbar targets.",
  tagline: "One shared tooltip bubble that morphs between toolbar targets.",
  category: "Overlays",
  badges: ["New", "Overlays", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "shared tooltip react",
    "morphing tooltip framer motion",
    "toolbar tooltip group",
    "tailwind tooltip",
  ],
  features: [
    "Renders one single tooltip node that glides smoothly across targets with layout springs.",
    "Works seamlessly with both pointer hover and keyboard focus.",
    "Respects prefers-reduced-motion.",
  ],
  accessibility: [
    "Links the active button to the tooltip with aria-describedby and role='tooltip'.",
    "Every icon-only button carries a descriptive aria-label.",
  ],
  props: [
    { name: "items", type: "TooltipAction[]", description: "Toolbar actions ({ id, label, tooltip, icon })." },
    { name: "className", type: "string", description: "Optional Tailwind classes." },
  ],
  usageCode: `import { SharedTooltipGroup } from "@/components/ui/shared-tooltip-group";

export function ActionToolbar() {
  return <SharedTooltipGroup />;
}`,
};

export default SharedTooltipGroupMeta;
