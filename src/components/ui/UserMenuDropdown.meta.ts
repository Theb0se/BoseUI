import type { PulseComponentMeta } from "../../types/component";

export const UserMenuDropdownMeta: PulseComponentMeta = {
  title: "User Menu Dropdown",
  description:
    "Avatar account menu dropdown featuring a shared layoutId hover highlight, profile summary header, and Escape focus return.",
  tagline: "Account dropdown menu with shared hover row highlight.",
  category: "Overlays",
  badges: ["New", "Navigation", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["user menu dropdown react", "account menu tailwind", "avatar popover"],
  features: [
    "Shared layoutId highlight glides smoothly between menu items.",
    "Escape and outside-click dismissal with focus return to avatar trigger.",
  ],
  accessibility: ["Uses role='menu' and role='menuitem' with aria-expanded."],
  props: [
    { name: "name", type: "string", default: '"Rishabh Bose"', description: "User display name." },
    { name: "email", type: "string", default: '"rishabh@boseui.site"', description: "User email line." },
    { name: "initials", type: "string", default: '"RB"', description: "Avatar fallback initials." },
  ],
  usageCode: `import { UserMenuDropdown } from "@/components/ui/user-menu-dropdown";

export function HeaderAccount() {
  return <UserMenuDropdown name="Rishabh Bose" email="rishabh@boseui.site" />;
}`,
};

export default UserMenuDropdownMeta;
